import type { Pool } from "pg";
import type { VersusResult } from "@/lib/achievements";
import { parsePlay, type Play } from "@/lib/game";
import { mergePlay, type Entry } from "@/lib/sync";

type Row = { slug: string; day: string; play: unknown };
const toEntries = (rows: Row[]): Entry[] =>
  rows.flatMap(({ slug, day, play }) => {
    const p = parsePlay(play);
    return p ? [{ slug, day, play: p }] : [];
  });

/** Toutes les parties et tous les versus du compte. */
export async function loadAccount(pool: Pool, user: string) {
  const [plays, versus] = await Promise.all([
    pool.query<Row>("select slug, to_char(day, 'YYYY-MM-DD') as day, play from plays where user_id = $1", [user]),
    pool.query<VersusResult>("select code, won from versus_results where user_id = $1", [user]),
  ]);
  return { entries: toEntries(plays.rows), versus: versus.rows };
}

/** Verse des parties dans le compte (fusion : la meilleure gagne) et des versus finis (le premier résultat reste).
 * full : synchro du chargement, on renvoie tout le compte ; sinon (une partie enregistrée), seulement les lignes touchées,
 * sans lire le reste du compte. */
export async function saveToAccount(pool: Pool, user: string, entries: Entry[], versus: VersusResult[], full: boolean) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    // Un envoi à la fois par compte : sans ce verrou, deux envois pour un jour pas encore en base s'écraseraient sans fusion
    // (il n'y a pas de ligne à verrouiller).
    await client.query("select pg_advisory_xact_lock(727002, hashtext($1))", [user]);
    const { rows } = await client.query<Row>(
      full
        ? "select slug, to_char(day, 'YYYY-MM-DD') as day, play from plays where user_id = $1 for update"
        : `select p.slug, to_char(p.day, 'YYYY-MM-DD') as day, p.play from plays p
           join unnest($2::text[], $3::date[]) as t(s, d) on p.slug = t.s and p.day = t.d
           where p.user_id = $1 for update of p`,
      full ? [user] : [user, entries.map((e) => e.slug), entries.map((e) => e.day)],
    );
    const merged = new Map<string, Entry>(toEntries(rows).map((e) => [`${e.slug}:${e.day}`, e]));
    const changed: Entry[] = [];
    for (const e of entries) {
      const key = `${e.slug}:${e.day}`;
      const before = merged.get(key);
      const play: Play = before ? mergePlay(before.play, e.play) : e.play;
      if (before && play === before.play) continue;
      const next = { ...e, play };
      merged.set(key, next);
      changed.push(next);
    }
    if (changed.length) {
      await client.query(
        `insert into plays (user_id, slug, day, play)
         select $1, s, d::date, p::jsonb from unnest($2::text[], $3::text[], $4::text[]) as t(s, d, p)
         on conflict (user_id, slug, day) do update set play = excluded.play, updated_at = now()`,
        [user, changed.map((e) => e.slug), changed.map((e) => e.day), changed.map((e) => JSON.stringify(e.play))],
      );
    }
    if (versus.length) {
      await client.query(
        `insert into versus_results (user_id, code, won)
         select $1, c, w from unnest($2::text[], $3::boolean[]) as t(c, w)
         on conflict do nothing`,
        [user, versus.map((v) => v.code), versus.map((v) => v.won)],
      );
    }
    const allVersus = full ? (await client.query<VersusResult>("select code, won from versus_results where user_id = $1", [user])).rows : versus;
    await client.query("commit");
    return { entries: full ? [...merged.values()] : changed, versus: allVersus };
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
