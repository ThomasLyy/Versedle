import { createHash, randomBytes, randomInt } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { getGame } from "@/games";
import { localGame } from "@/lib/answers";
import { compare, todayKey, type Verdict } from "@/lib/game";
import type { Locale } from "@/lib/i18n";
import { ATTEMPT_MS, matchWinner, newCode, drawable, raceRanking, roundResult, standings, type Seat, type Side } from "@/lib/versus";

/** Pause entre deux manches, au plus : le récap reste affiché jusqu'à ce que tous les joueurs soient prêts. */
const BETWEEN_ROUNDS_MS = 30_000;
/** Tous prêts : la manche suivante démarre après ce décompte. */
const READY_MS = 3000;
/** Sans nouvelle d'un joueur depuis ce délai, il est parti. Duel : l'autre gagne la partie. Course : il perd la manche, et la
 * partie s'arrête s'il ne reste qu'un joueur. */
const TIMEOUT_MS = 60_000;
/** Sans nouvelle depuis ce délai : hors ligne. */
const OFFLINE_MS = 15_000;
/** Marge du chrono par essai, pour un essai envoyé à la dernière seconde. */
const GRACE_MS = 1500;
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
  theirs: { id?: string; verdicts: Verdict[] }[]; // persos de l'adversaire seulement une fois la manche finie ; vide en course
  // Par siège :
  attempts: number[];
  gaveUp: boolean[]; // abandon ou temps écoulé
  timedOut: boolean[];
  found: boolean[]; // dit dès qu'un joueur trouve : l'autre sait combien d'essais il lui reste
  deadlines: string[]; // fin du chrono de l'essai en cours, pour qui joue encore
  ready: boolean[]; // prêts pour cette manche, pendant la pause qui la précède
  ranking?: Seat[]; // course, manche finie : du 1er au dernier, abandons absents
};

export type VersusState = {
  code: string;
  now: string; // heure du serveur, pour le décompte entre deux manches
  seat: Seat | null; // null : pas (encore) dans ce salon
  status: "waiting" | "playing" | "finished";
  race: boolean; // course jusqu'à 8, sinon duel
  bestOf: number; // course : nombre de manches
  drawOnTie: boolean; // égalité d'essais : manche nulle, sinon le plus rapide gagne
  slugs: string[];
  gen?: number; // palier de générations (Pokémon) ; absent : toutes
  players: { pseudo: string; online: boolean }[];
  wins: number[]; // duel
  standings?: { seat: Seat; points: number }[]; // course : classement général
  host?: Seat; // course en attente : qui peut la lancer
  winner: Seat | null;
  round?: RoundView; // dernière manche (en cours, ou à venir pendant la pause)
  last?: RoundView; // manche précédente, finie
  rematch?: string;
  record?: [number, number]; // partie finie entre deux comptes : victoires de chacun (moi, l'autre) sur tous leurs affrontements
};

type Room = {
  code: string;
  slugs: string[];
  max_gen: number | null;
  best_of: number;
  race: boolean;
  draw_on_tie: boolean;
  status: VersusState["status"];
  wins: number[];
  winner: Seat | null;
  rematch: string | null;
};
type Player = { seat: Seat; token_hash: string; pseudo: string; last_seen: Date; user_id: string | null };
type Round = {
  n: number;
  slug: string;
  answer: string;
  started_at: Date;
  ended_at: Date | null;
  winner: Seat | null;
  gave_up: boolean[];
  timed_out: boolean[];
  ready: boolean[];
  ranking: Seat[] | null;
};
type Guess = { n: number; seat: Seat; k: number; guess: string; at: Date };

const ROOM = "code, slugs, max_gen, best_of, race, draw_on_tie, status, wins, winner, rematch";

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
  await pool.query(
    `with seen as (
       update versus_players set last_seen = now() where code = $1 and seat = $2 and last_seen < now() - interval '10 seconds' returning code
     )
     update versus_rooms set updated_at = now() where code in (select code from seen)`,
    [code, seat],
  );
}

/** Exécute fn dans une transaction, le salon verrouillé (deux essais simultanés ne peuvent pas décider deux issues). */
export async function withRoom<T>(pool: Pool, code: string, fn: (c: PoolClient, room: Room) => Promise<T>): Promise<T | null> {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const { rows } = await client.query<Room>(`select ${ROOM} from versus_rooms where code = $1 for update`, [code]);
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

/** Tire l'univers puis le perso d'une manche parmi ceux que donne drawable (jamais la réponse du jour), sans répéter
 * les manches déjà jouées (used) tant qu'il en reste. */
function draw(slugs: string[], used: Set<string>, gen?: number, today = todayKey()): { slug: string; answer: string } {
  // Un univers masqué après la création du salon ne se tire plus.
  const pools = slugs.filter((slug) => getGame(slug)).map((slug) => ({ slug, ids: drawable(getGame(slug)!, today, gen) }));
  const fresh = pools.map((p) => ({ slug: p.slug, ids: p.ids.filter((id) => !used.has(`${p.slug}:${id}`)) })).filter((p) => p.ids.length);
  const candidates = fresh.length ? fresh : pools;
  const pick = candidates[randomInt(candidates.length)];
  return { slug: pick.slug, answer: pick.ids[randomInt(pick.ids.length)] };
}

export async function startRound(c: PoolClient, room: Room, n: number, delayMs: number) {
  // Manches du salon et de ceux dont il est la revanche, de proche en proche (tant qu'ils existent : ROOM_TTL).
  const { rows } = await c.query<{ slug: string; answer: string }>(
    `with recursive chain as (
       select $1::text as code
       union select r.code from versus_rooms r join chain on r.rematch = chain.code
     )
     select slug, answer from versus_rounds where code in (select code from chain)`,
    [room.code],
  );
  const { slug, answer } = draw(room.slugs, new Set(rows.map((r) => `${r.slug}:${r.answer}`)), room.max_gen ?? undefined);
  await c.query(
    `insert into versus_rounds (code, n, slug, answer, started_at, gave_up, timed_out, ready)
     select $1, $2, $3, $4, now() + make_interval(secs => $5), f, f, f
     from (select array_fill(false, array[count(*)::int]) as f from versus_players where code = $1) seats`,
    [room.code, n, slug, answer, delayMs / 1000],
  );
}

/** Supprime les salons abandonnés. skip locked : un salon verrouillé est en cours d'usage ; l'attendre pourrait bloquer
 * la requête qui le tient. */
export async function pruneRooms(pool: Pool) {
  await pool.query(
    `delete from versus_rooms where code in
       (select code from versus_rooms where updated_at < now() - interval '${ROOM_TTL}' for update skip locked)`,
  );
}

/** Crée un salon : le créateur prend le siège 0. Une seule requête (salon et siège ensemble), sur la connexion donnée :
 * la revanche passe celle qui tient déjà le salon verrouillé, sans en prendre une 2e au pool. */
export async function createRoom(c: Queryable, slugs: string[], race: boolean, bestOf: number, drawOnTie: boolean, pseudo: string, userId: string | null, gen: number | null) {
  const token = newToken();
  for (let tries = 0; tries < 5; tries++) {
    const code = newCode();
    const { rowCount } = await c.query(
      `with room as (insert into versus_rooms (code, slugs, best_of, draw_on_tie, max_gen, race) values ($1, $2, $3, $7, $8, $9) on conflict do nothing returning code)
       insert into versus_players (code, seat, token_hash, pseudo, user_id) select code, 0, $4, $5, $6 from room`,
      [code, slugs, bestOf, hashToken(token), pseudo, userId, drawOnTie, gen, race],
    );
    if (rowCount) return { code, token }; // sinon code déjà pris : on en tire un autre
  }
  throw new Error("no free room code");
}

/** Tout le salon, à l'heure de la base. */
async function load(c: Queryable, code: string) {
  const [room, players, rounds, guesses] = await Promise.all([
    c.query<Room & { now: Date }>(`select ${ROOM}, now() as now from versus_rooms where code = $1`, [code]),
    c.query<Player>("select seat, token_hash, pseudo, last_seen, user_id from versus_players where code = $1 order by seat", [code]),
    c.query<Round>("select n, slug, answer, started_at, ended_at, winner, gave_up, timed_out, ready, ranking from versus_rounds where code = $1 order by n", [code]),
    c.query<Guess>("select n, seat, k, guess, at from versus_guesses where code = $1 order by n, seat, k", [code]),
  ]);
  return { room: room.rows[0], players: players.rows, rounds: rounds.rows, guesses: guesses.rows };
}
type Data = Awaited<ReturnType<typeof load>>;

/** Siège du porteur du jeton, ou null. */
export async function seatOf(c: Queryable, code: string, token: string | undefined): Promise<Seat | null> {
  if (!token) return null;
  const { rows } = await c.query<{ seat: Seat }>("select seat from versus_players where code = $1 and token_hash = $2", [code, hashToken(token)]);
  return rows[0]?.seat ?? null;
}

/** Sides d'une manche, pour roundResult et raceRanking. */
function sides(round: Round, guesses: Guess[]): Side[] {
  return round.gave_up.map((gaveUp, seat) => {
    const mine = guesses.filter((g) => g.n === round.n && g.seat === seat);
    const last = mine.at(-1);
    const found = last?.guess === round.answer;
    return { attempts: mine.length, gaveUp, ...(found && { foundAt: last!.at.getTime() - round.started_at.getTime() }) };
  });
}

/** Fin du chrono de l'essai en cours : ATTEMPT_MS après le début de la manche ou l'essai précédent. */
const deadline = (round: Round, guesses: Guess[], seat: Seat) =>
  (guesses.findLast((g) => g.n === round.n && g.seat === seat)?.at ?? round.started_at).getTime() + ATTEMPT_MS;

/** Ce que le temps a tranché sans que ce soit encore écrit, vu par `seat` (lui est là, puisqu'il appelle).
 * deserted : tous les autres sont partis. late : ceux qui perdent la manche, chrono écoulé ou partis. */
function overdue({ room, players, rounds, guesses }: Data, seat: Seat) {
  const now = room.now.getTime();
  const gone = (s: Seat) => s !== seat && now - players[s].last_seen.getTime() > TIMEOUT_MS;
  const round = rounds.at(-1);
  const live = !!round && !round.ended_at && round.started_at.getTime() <= now;
  return {
    deserted: players.every((p) => p.seat === seat || gone(p.seat)),
    late: !live
      ? []
      : sides(round, guesses).flatMap((s, i) =>
          !s.gaveUp && s.foundAt === undefined && (gone(i) || now > deadline(round, guesses, i) + GRACE_MS) ? [i] : [],
        ),
  };
}

async function finish(c: PoolClient, room: Room, winner: Seat | null) {
  await c.query("update versus_rooms set status = 'finished', winner = $2 where code = $1", [room.code, winner]);
  Object.assign(room, { status: "finished", winner });
  if (!room.race) await recordMatch(c, room.code);
}

/** Après un essai ou un abandon : clôt la manche si l'issue est jouée, compte la victoire, lance la suivante ou finit la partie. */
export async function settle(c: PoolClient, room: Room) {
  const { rounds, guesses } = await load(c, room.code);
  const round = rounds.at(-1);
  if (!round || round.ended_at) return;
  const played = sides(round, guesses);
  if (room.race) {
    const ranking = raceRanking(played);
    if (!ranking) return;
    await c.query("update versus_rounds set ended_at = now(), winner = $3, ranking = $4 where code = $1 and n = $2", [room.code, round.n, ranking[0] ?? null, ranking]);
    if (round.n < room.best_of) return startRound(c, room, round.n + 1, BETWEEN_ROUNDS_MS);
    const [first] = standings([...rounds.slice(0, -1).map((r) => r.ranking ?? []), ranking], played.length);
    return finish(c, room, first.points ? first.seat : null);
  }
  const result = roundResult(played, room.draw_on_tie);
  if (!result.done) return;
  await c.query("update versus_rounds set ended_at = now(), winner = $3 where code = $1 and n = $2", [room.code, round.n, result.winner]);
  // Manche nulle (deux abandons, ou même nombre d'essais si le salon le veut) : rejouée avec un autre perso, sans point.
  if (result.winner !== null) room.wins[result.winner]++;
  await c.query("update versus_rooms set wins = $2 where code = $1", [room.code, room.wins]);
  const winner = matchWinner(room.wins, room.best_of);
  if (winner === null) await startRound(c, room, round.n + 1, BETWEEN_ROUNDS_MS);
  else await finish(c, room, winner);
}

/** Partie finie entre deux comptes différents : gardée pour leur historique (le salon, lui, est effacé après 1 h). */
async function recordMatch(c: Queryable, code: string) {
  await c.query(
    `insert into versus_matches (code, user0, user1, pseudo0, pseudo1, wins, winner)
     select r.code, p0.user_id, p1.user_id, p0.pseudo, p1.pseudo, r.wins, r.winner
     from versus_rooms r
     join versus_players p0 on p0.code = r.code and p0.seat = 0
     join versus_players p1 on p1.code = r.code and p1.seat = 1
     where r.code = $1 and r.status = 'finished' and r.winner is not null and p0.user_id <> p1.user_id
     on conflict do nothing`,
    [code],
  );
}

/** Lance la course : au moins 2 joueurs, et le premier en ligne dans l'ordre d'arrivée (le créateur, ou le suivant s'il est parti). */
export async function startRace(c: PoolClient, room: Room, seat: Seat): Promise<boolean> {
  if (!room.race || room.status !== "waiting") return false;
  const { room: fresh, players } = await load(c, room.code);
  if (players.length < 2 || hostOf(players, fresh.now) !== seat) return false;
  await c.query("update versus_rooms set status = 'playing' where code = $1", [room.code]);
  await startRound(c, room, 1, READY_MS);
  return true;
}

const online = (p: Player, now: Date) => now.getTime() - p.last_seen.getTime() < OFFLINE_MS;
const hostOf = (players: Player[], now: Date): Seat => (players.find((p) => online(p, now)) ?? players[0]).seat;

/** Prêt pour la manche n, pendant la pause qui la précède ; tous prêts : elle démarre dans READY_MS. false si refusé.
 * En course, on n'attend pas ceux qui sont hors ligne. */
export async function setReady(c: PoolClient, room: Room, n: number, seat: Seat): Promise<boolean> {
  const { rows } = await c.query<{ ready: boolean[] }>(
    `update versus_rounds set ready[$3 + 1] = true
     where code = $1 and n = $2 and started_at > now() and n = (select max(n) from versus_rounds where code = $1)
     returning ready`,
    [room.code, n, seat],
  );
  if (!rows[0]) return false;
  const { room: fresh, players } = await load(c, room.code);
  if (players.every((p) => rows[0].ready[p.seat] || (room.race && !online(p, fresh.now)))) {
    await c.query(
      "update versus_rounds set started_at = least(started_at, now() + make_interval(secs => $3)) where code = $1 and n = $2",
      [room.code, n, READY_MS / 1000],
    );
  }
  return true;
}

/** Signe de vie du joueur, puis application de ce que le temps a tranché (voir overdue). Met room à jour si la partie finit. */
export async function heartbeat(c: PoolClient, room: Room, seat: Seat) {
  await c.query("update versus_players set last_seen = now() where code = $1 and seat = $2", [room.code, seat]);
  if (room.status !== "playing") return;
  const data = await load(c, room.code);
  const { deserted, late } = overdue(data, seat);
  if (deserted) return finish(c, room, seat);
  if (!late.length) return;
  const round = data.rounds.at(-1)!;
  const mark = (flags: boolean[]) => round.gave_up.map((_, s) => !!flags[s] || late.includes(s));
  await c.query("update versus_rounds set gave_up = $3, timed_out = $4 where code = $1 and n = $2", [room.code, round.n, mark(round.gave_up), mark(round.timed_out)]);
  await settle(c, room);
}

/** État du salon vu par un siège : couleurs de l'adversaire, mais ni ses persos ni la réponse avant la fin de la manche. */
export const view = async (c: Queryable, code: string, seat: Seat | null, lang: Locale) => render(c, await load(c, code), seat, lang);

/** view, et s'il reste à appliquer sous verrou ce que le temps a tranché (heartbeat). */
export async function poll(c: Queryable, code: string, seat: Seat | null, lang: Locale) {
  const data = await load(c, code);
  const { deserted, late } = seat !== null && data.room.status === "playing" ? overdue(data, seat) : { deserted: false, late: [] };
  return { state: await render(c, data, seat, lang), due: deserted || late.length > 0 };
}

async function render(c: Queryable, { room, players, rounds, guesses }: Data, seat: Seat | null, lang: Locale): Promise<VersusState> {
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
    const played = sides(round, guesses);
    return {
      n: round.n,
      slug: round.slug,
      startsAt: round.started_at.toISOString(),
      ended,
      winner: round.winner,
      ...(ended && { answer: round.answer }),
      mine: rowsOf(me),
      theirs: room.race ? [] : rowsOf(me === 0 ? 1 : 0).map((r) => (ended ? r : { verdicts: r.verdicts })),
      attempts: played.map((s) => s.attempts),
      gaveUp: round.gave_up,
      timedOut: round.timed_out,
      found: played.map((s) => s.foundAt !== undefined),
      deadlines: played.map((_, s) => new Date(deadline(round, guesses, s)).toISOString()),
      ready: round.ready,
      ...(round.ranking && { ranking: round.ranking }),
    };
  };

  const current = rounds.at(-1);
  const previous = rounds.filter((r) => r.ended_at).at(-1);
  // Pas dans le salon : seulement qui joue et le score, rien de la manche.
  const inRoom = seat !== null;
  const record = inRoom && !room.race && room.status === "finished" ? await headToHead(c, players, seat) : undefined;
  return {
    code: room.code,
    now: room.now.toISOString(),
    seat,
    status: room.status,
    race: room.race,
    bestOf: room.best_of,
    drawOnTie: room.draw_on_tie,
    slugs: room.slugs,
    ...(room.max_gen && { gen: room.max_gen }),
    players: players.map((p) => ({ pseudo: p.pseudo, online: online(p, room.now) })),
    wins: room.wins,
    // Le vainqueur d'abord : il peut l'être parce que tous les autres sont partis.
    ...(room.race && { standings: standings(rounds.flatMap((r) => (r.ranking ? [r.ranking] : [])), players.length).sort((a, b) => +(b.seat === room.winner) - +(a.seat === room.winner)) }),
    ...(room.race && room.status === "waiting" && { host: hostOf(players, room.now) }),
    winner: room.winner,
    ...(inRoom && current && { round: roundView(current) }),
    ...(inRoom && previous && previous !== current && { last: roundView(previous) }),
    ...(room.rematch && { rematch: room.rematch }),
    ...(record && { record }),
  };
}

export type VersusHistory = {
  opponents: { pseudo: string; wins: number; losses: number }[];
  matches: { code: string; at: string; opponent: string; mine: number; theirs: number; won: boolean }[];
};

/** Affrontements d'un compte contre d'autres comptes : bilan par adversaire (tous), et les 20 dernières parties.
 * Pseudo : celui du compte adverse aujourd'hui, sinon celui qu'il avait pris dans le salon. */
export async function versusHistory(pool: Pool, user: string): Promise<VersusHistory> {
  const mine = `select code, finished_at,
      case when user0 = $1 then user1 else user0 end as opp,
      case when user0 = $1 then pseudo1 else pseudo0 end as opp_pseudo,
      case when user0 = $1 then 0 else 1 end as seat, wins, winner
    from versus_matches where user0 = $1 or user1 = $1`;
  const pseudo = `coalesce(u."displayUsername", u.username, m.opp_pseudo)`;
  const [opponents, matches] = await Promise.all([
    pool.query<VersusHistory["opponents"][number]>(
      `select (array_agg(${pseudo} order by m.finished_at desc))[1] as pseudo,
              count(*) filter (where m.winner = m.seat)::int as wins, count(*) filter (where m.winner <> m.seat)::int as losses
       from (${mine}) m join "user" u on u.id = m.opp
       group by m.opp order by max(m.finished_at) desc`,
      [user],
    ),
    pool.query<VersusHistory["matches"][number]>(
      `select m.code, to_char(m.finished_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as at, ${pseudo} as opponent,
              m.wins[m.seat + 1] as mine, m.wins[2 - m.seat] as theirs, m.winner = m.seat as won
       from (${mine}) m join "user" u on u.id = m.opp
       order by m.finished_at desc limit 20`,
      [user],
    ),
  ]);
  return { opponents: opponents.rows, matches: matches.rows };
}

/** Bilan de tous les affrontements entre les deux comptes du salon, vu du siège `seat` ; undefined sans deux comptes. */
async function headToHead(c: Queryable, players: Player[], seat: Seat): Promise<[number, number] | undefined> {
  const me = players.find((p) => p.seat === seat)?.user_id;
  const them = players.find((p) => p.seat !== seat)?.user_id;
  if (!me || !them || me === them) return undefined;
  const { rows } = await c.query<{ mine: number; theirs: number }>(
    `select count(*) filter (where (case winner when 0 then user0 else user1 end) = $1)::int as mine,
            count(*) filter (where (case winner when 0 then user0 else user1 end) = $2)::int as theirs
     from versus_matches where (user0 = $1 and user1 = $2) or (user0 = $2 and user1 = $1)`,
    [me, them],
  );
  return [rows[0].mine, rows[0].theirs];
}

export type { Room };
