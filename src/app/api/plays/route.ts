import { games } from "@/games";
import { db } from "@/lib/db";
import { parsePlay, todayKey, type Play } from "@/lib/game";
import { MAX_BODY_BYTES, parseEntries, parseVersus } from "@/lib/plays-api";
import type { VersusResult } from "@/lib/achievements";
import { userId } from "@/lib/session";
import { mergePlay, type Entry } from "@/lib/sync";

const SLUGS = new Set(games.map((g) => g.slug));
const NO_STORE = { "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });

type Row = { slug: string; day: string; play: unknown };
const toEntries = (rows: Row[]): Entry[] =>
  rows.flatMap(({ slug, day, play }) => {
    const p = parsePlay(play);
    return p ? [{ slug, day, play: p }] : [];
  });

/** Toutes les parties du compte. */
export async function GET(request: Request) {
  const pool = db();
  const user = await userId(request);
  if (!pool || !user) return json({ error: "unauthorized" }, 401);
  const { rows } = await pool.query<Row>("select slug, to_char(day, 'YYYY-MM-DD') as day, play from plays where user_id = $1", [user]);
  const versus = await pool.query<VersusResult>("select code, won from versus_results where user_id = $1", [user]);
  return json({ entries: toEntries(rows), versus: versus.rows });
}

/** Verse des parties dans le compte (fusion avec l'existant, la meilleure gagne) et renvoie toutes les parties du compte. */
export async function PUT(request: Request) {
  const pool = db();
  const user = await userId(request);
  if (!pool || !user) return json({ error: "unauthorized" }, 401);

  // Taille annoncée d'abord (on ne lit pas un corps énorme), puis taille réelle (l'en-tête peut mentir ou manquer).
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return json({ error: "too large" }, 413);
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return json({ error: "too large" }, 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: "bad json" }, 400);
  }
  const entries = parseEntries(body, todayKey(), SLUGS);
  const versus = parseVersus(body);
  if (!entries || !versus) return json({ error: "bad entries" }, 400);

  const client = await pool.connect();
  try {
    await client.query("begin");
    const { rows } = await client.query<Row>(
      "select slug, to_char(day, 'YYYY-MM-DD') as day, play from plays where user_id = $1 for update",
      [user],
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
    // Un versus fini ne change plus : le premier résultat reçu reste.
    if (versus.length) {
      await client.query(
        `insert into versus_results (user_id, code, won)
         select $1, c, w from unnest($2::text[], $3::boolean[]) as t(c, w)
         on conflict do nothing`,
        [user, versus.map((v) => v.code), versus.map((v) => v.won)],
      );
    }
    const allVersus = await client.query<VersusResult>("select code, won from versus_results where user_id = $1", [user]);
    await client.query("commit");
    return json({ entries: [...merged.values()], versus: allVersus.rows });
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
