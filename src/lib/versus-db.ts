import { createHash, randomBytes, randomInt } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { getGame } from "@/games";
import { localGame } from "@/lib/answers";
import { answerId, compare, localize, todayKey, type Verdict } from "@/lib/game";
import type { Locale } from "@/lib/i18n";
import { matchWinner, newCode, pastAnswers, roundResult, type BestOf, type Seat, type Side } from "@/lib/versus";

/** Pause entre deux manches : le temps de voir la réponse. */
const BETWEEN_ROUNDS_MS = 5000;
/** Sans nouvelle d'un joueur depuis ce délai, l'autre gagne la partie. */
const TIMEOUT_MS = 60_000;
/** Salon sans activité depuis ce délai : supprimé. */
const ROOM_TTL = "1 hour";

export type RoundView = {
  n: number;
  slug: string;
  startsAt: string;
  ended: boolean;
  winner: Seat | null;
  answer?: string; // seulement une fois la manche finie
  mine: { id: string; verdicts: Verdict[] }[];
  theirs: { id?: string; verdicts: Verdict[] }[]; // persos de l'adversaire seulement une fois la manche finie
  gaveUp: [boolean, boolean];
};

export type VersusState = {
  code: string;
  now: string; // heure du serveur, pour le décompte entre deux manches
  seat: Seat | null; // null : pas (encore) dans ce salon
  status: "waiting" | "playing" | "finished";
  bestOf: BestOf;
  slugs: string[];
  players: { pseudo: string; online: boolean }[];
  wins: [number, number];
  winner: Seat | null;
  round?: RoundView; // dernière manche (en cours, ou à venir pendant la pause)
  last?: RoundView; // manche précédente, finie
  rematch?: string;
};

type Room = { code: string; slugs: string[]; best_of: BestOf; status: VersusState["status"]; wins: [number, number]; winner: Seat | null; rematch: string | null };
type Player = { seat: Seat; token_hash: string; pseudo: string; last_seen: Date };
type Round = { n: number; slug: string; answer: string; started_at: Date; ended_at: Date | null; winner: Seat | null; gave_up: [boolean, boolean] };
type Guess = { n: number; seat: Seat; k: number; guess: string; at: Date };

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

/** Connexion ou client : ce qu'il faut pour lancer une requête. */
type Queryable = Pick<PoolClient, "query">;

/** Lecture cohérente du salon, sans verrou ni écriture (l'interrogation de chaque seconde) ; null si le salon n'existe pas. */
export async function snapshot<T>(pool: Pool, code: string, fn: (c: PoolClient) => Promise<T>): Promise<T | null> {
  const client = await pool.connect();
  try {
    await client.query("begin transaction isolation level repeatable read read only");
    const exists = await client.query("select 1 from versus_rooms where code = $1", [code]);
    const out = exists.rowCount ? await fn(client) : null;
    await client.query("commit");
    return out;
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** Signe de vie, écrit au plus toutes les 10 s (garde aussi le salon en vie). Seuil « en ligne » : 15 s, voir view. */
export async function touch(pool: Pool, code: string, seat: Seat) {
  const { rowCount } = await pool.query(
    "update versus_players set last_seen = now() where code = $1 and seat = $2 and last_seen < now() - interval '10 seconds'",
    [code, seat],
  );
  if (rowCount) await pool.query("update versus_rooms set updated_at = now() where code = $1", [code]);
}

/** Exécute fn dans une transaction, le salon verrouillé (deux essais simultanés ne peuvent pas décider deux issues). */
export async function withRoom<T>(pool: Pool, code: string, fn: (c: PoolClient, room: Room) => Promise<T>): Promise<T | null> {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const { rows } = await client.query<Room>("select code, slugs, best_of, status, wins, winner, rematch from versus_rooms where code = $1 for update", [code]);
    if (!rows[0]) {
      await client.query("rollback");
      return null;
    }
    const out = await fn(client, rows[0]);
    await client.query("update versus_rooms set updated_at = now() where code = $1", [code]);
    await client.query("commit");
    return out;
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** Tire l'univers puis le perso d'une manche parmi les réponses déjà passées (jamais celle du jour ni une à venir), sans répéter
 * ceux du salon. Univers ouvert aujourd'hui (rien de passé) : tiré seulement si aucun autre ne peut l'être. */
function draw(slugs: string[], used: Set<string>, today = todayKey()): { slug: string; answer: string } {
  const pools = slugs.map((slug) => {
    const def = getGame(slug)!;
    const past = pastAnswers(def.schedule, today);
    const todays = answerId(def.schedule, today);
    return { slug, ids: past, fallback: def.characters.map((c) => String(localize(c.name, "en"))).filter((id) => id !== todays) };
  });
  const fresh = (list: string[], slug: string) => list.filter((id) => !used.has(`${slug}:${id}`));
  const candidates =
    [pools.map((p) => ({ slug: p.slug, ids: fresh(p.ids, p.slug) })), pools.map((p) => ({ slug: p.slug, ids: p.ids })), pools.map((p) => ({ slug: p.slug, ids: p.fallback }))]
      .map((level) => level.filter((p) => p.ids.length))
      .find((level) => level.length) ?? [];
  const pick = candidates[randomInt(candidates.length)];
  return { slug: pick.slug, answer: pick.ids[randomInt(pick.ids.length)] };
}

export async function startRound(c: PoolClient, room: Room, n: number, delayMs: number) {
  const { rows } = await c.query<{ slug: string; answer: string }>("select slug, answer from versus_rounds where code = $1", [room.code]);
  const { slug, answer } = draw(room.slugs, new Set(rows.map((r) => `${r.slug}:${r.answer}`)));
  await c.query(
    "insert into versus_rounds (code, n, slug, answer, started_at) values ($1, $2, $3, $4, now() + make_interval(secs => $5))",
    [room.code, n, slug, answer, delayMs / 1000],
  );
}

/** Crée un salon : le créateur prend le siège 0. Supprime au passage les salons abandonnés. */
export async function createRoom(pool: Pool, slugs: string[], bestOf: BestOf, pseudo: string, userId: string | null) {
  // skip locked : un salon verrouillé est en cours d'usage (une revanche demandée longtemps après le tient) ; l'attendre
  // bloquerait la requête qui le tient, pour toujours.
  await pool.query(
    `delete from versus_rooms where code in
       (select code from versus_rooms where updated_at < now() - interval '${ROOM_TTL}' for update skip locked)`,
  );
  const token = newToken();
  for (let tries = 0; tries < 5; tries++) {
    const code = newCode();
    const client = await pool.connect();
    try {
      await client.query("begin");
      const inserted = await client.query("insert into versus_rooms (code, slugs, best_of) values ($1, $2, $3) on conflict do nothing", [code, slugs, bestOf]);
      if (!inserted.rowCount) {
        await client.query("rollback");
        continue; // code déjà pris : on en tire un autre
      }
      await client.query("insert into versus_players (code, seat, token_hash, pseudo, user_id) values ($1, 0, $2, $3, $4)", [code, hashToken(token), pseudo, userId]);
      await client.query("commit");
      return { code, token };
    } catch (e) {
      await client.query("rollback").catch(() => {});
      throw e;
    } finally {
      client.release();
    }
  }
  throw new Error("no free room code");
}

async function load(c: Queryable, code: string) {
  const [players, rounds, guesses] = await Promise.all([
    c.query<Player>("select seat, token_hash, pseudo, last_seen from versus_players where code = $1 order by seat", [code]),
    c.query<Round>("select n, slug, answer, started_at, ended_at, winner, gave_up from versus_rounds where code = $1 order by n", [code]),
    c.query<Guess>("select n, seat, k, guess, at from versus_guesses where code = $1 order by n, seat, k", [code]),
  ]);
  return { players: players.rows, rounds: rounds.rows, guesses: guesses.rows };
}

/** Siège du porteur du jeton, ou null. */
export async function seatOf(c: Queryable, code: string, token: string | undefined): Promise<Seat | null> {
  if (!token) return null;
  const { rows } = await c.query<{ seat: Seat }>("select seat from versus_players where code = $1 and token_hash = $2", [code, hashToken(token)]);
  return rows[0]?.seat ?? null;
}

/** Sides d'une manche, pour roundResult. */
function sides(round: Round, guesses: Guess[]): [Side, Side] {
  return ([0, 1] as const).map((seat) => {
    const mine = guesses.filter((g) => g.n === round.n && g.seat === seat);
    const last = mine.at(-1);
    const found = last?.guess === round.answer;
    return {
      attempts: mine.length,
      gaveUp: round.gave_up[seat],
      ...(found && { foundAt: last!.at.getTime() - round.started_at.getTime() }),
    };
  }) as [Side, Side];
}

/** Après un essai ou un abandon : clôt la manche si l'issue est jouée, compte la victoire, lance la suivante ou finit la partie. */
export async function settle(c: PoolClient, room: Room) {
  const { rounds, guesses } = await load(c, room.code);
  const round = rounds.at(-1);
  if (!round || round.ended_at) return;
  const result = roundResult(sides(round, guesses));
  if (!result.done) return;
  await c.query("update versus_rounds set ended_at = now(), winner = $3 where code = $1 and n = $2", [room.code, round.n, result.winner]);
  // Manche nulle (deux abandons) : rejouée avec un autre perso, sans point.
  const wins: [number, number] = [...room.wins];
  if (result.winner !== null) wins[result.winner]++;
  const winner = matchWinner(wins, room.best_of);
  await c.query("update versus_rooms set wins = $2, winner = $3, status = $4 where code = $1", [room.code, wins, winner, winner === null ? "playing" : "finished"]);
  if (winner === null) await startRound(c, room, round.n + 1, BETWEEN_ROUNDS_MS);
}

/** Signe de vie du joueur ; règle des 60 s pour l'autre. */
export async function heartbeat(c: PoolClient, room: Room, seat: Seat | null) {
  if (seat !== null) await c.query("update versus_players set last_seen = now() where code = $1 and seat = $2", [room.code, seat]);
  if (room.status !== "playing" || seat === null) return;
  const { rows } = await c.query<{ stale: boolean }>(
    "select last_seen < now() - make_interval(secs => $3) as stale from versus_players where code = $1 and seat = $2",
    [room.code, seat === 0 ? 1 : 0, TIMEOUT_MS / 1000],
  );
  if (rows[0]?.stale) await c.query("update versus_rooms set status = 'finished', winner = $2 where code = $1", [room.code, seat]);
}

/** État du salon vu par un siège : couleurs de l'adversaire, mais ni ses persos ni la réponse avant la fin de la manche. */
export async function view(c: Queryable, code: string, seat: Seat | null, lang: Locale): Promise<VersusState> {
  const { rows } = await c.query<Room & { now: Date }>("select code, slugs, best_of, status, wins, winner, rematch, now() as now from versus_rooms where code = $1", [code]);
  const room = rows[0];
  const { players, rounds, guesses } = await load(c, code);
  const now = room.now.getTime();

  const roundView = (round: Round): RoundView => {
    const game = localGame(round.slug, lang)!;
    const byId = new Map(game.characters.map((ch) => [ch.id, ch]));
    const answer = byId.get(round.answer)!;
    const rowsOf = (s: Seat) =>
      guesses
        .filter((g) => g.n === round.n && g.seat === s)
        .map((g) => ({ id: g.guess, verdicts: game.attributes.map((a) => compare(a, byId.get(g.guess)!, answer)) }));
    const ended = !!round.ended_at;
    const me = seat ?? 0;
    return {
      n: round.n,
      slug: round.slug,
      startsAt: round.started_at.toISOString(),
      ended,
      winner: round.winner,
      ...(ended && { answer: round.answer }),
      mine: rowsOf(me),
      theirs: rowsOf(me === 0 ? 1 : 0).map((r) => (ended ? r : { verdicts: r.verdicts })),
      gaveUp: round.gave_up,
    };
  };

  const current = rounds.at(-1);
  const previous = rounds.filter((r) => r.ended_at).at(-1);
  // Pas dans le salon : seulement qui joue et le score, rien de la manche.
  const inRoom = seat !== null;
  return {
    code,
    now: room.now.toISOString(),
    seat,
    status: room.status,
    bestOf: room.best_of,
    slugs: room.slugs,
    players: players.map((p) => ({ pseudo: p.pseudo, online: now - p.last_seen.getTime() < 15_000 })),
    wins: room.wins,
    winner: room.winner,
    ...(inRoom && current && { round: roundView(current) }),
    ...(inRoom && previous && previous !== current && { last: roundView(previous) }),
    ...(room.rematch && { rematch: room.rematch }),
  };
}

export type { Room };
