import { answerId, type GameDef } from "./game.ts";
import { isGen } from "./gen.ts";
import { isValidPseudo } from "./pseudo.ts";

/** Place dans le salon, dans l'ordre d'arrivée. Duel : 0 ou 1. Course : 0 à MAX_RACERS - 1. */
export type Seat = number;
/** Un joueur dans une manche. foundAt : ms depuis le début de la manche, s'il a trouvé. */
export type Side = { attempts: number; foundAt?: number; gaveUp: boolean };
type RoundResult = { done: false } | { done: true; winner: Seat | null }; // null : manche nulle (deux abandons)

const other = (s: Seat): Seat => (s === 0 ? 1 : 0);

/** Issue d'une manche, dès qu'aucun essai futur ne peut plus la changer. Moins d'essais gagne ; à égalité d'essais,
 * drawOnTie (réglage du salon) : manche nulle, sinon le plus rapide. Celui qui n'a pas trouvé joue donc jusqu'au même
 * nombre d'essais que l'autre (manche nulle), ou un de moins (le plus rapide : égaler ne lui servirait à rien). */
export function roundResult(sides: Side[], drawOnTie: boolean): RoundResult {
  const [a, b] = sides;
  if (a.gaveUp && b.gaveUp) return { done: true, winner: null };
  if (a.gaveUp) return { done: true, winner: 1 };
  if (b.gaveUp) return { done: true, winner: 0 };
  const aFound = a.foundAt !== undefined;
  const bFound = b.foundAt !== undefined;
  if (aFound && bFound) {
    if (a.attempts !== b.attempts) return { done: true, winner: a.attempts < b.attempts ? 0 : 1 };
    return { done: true, winner: drawOnTie ? null : a.foundAt! <= b.foundAt! ? 0 : 1 };
  }
  if (!aFound && !bFound) return { done: false };
  const finder: Seat = aFound ? 0 : 1;
  return sides[other(finder)].attempts >= triesLeftLimit(sides[finder].attempts, drawOnTie) ? { done: true, winner: finder } : { done: false };
}

/** Essais auxquels a droit celui qui n'a pas trouvé, quand l'autre a trouvé en `found` essais. */
export const triesLeftLimit = (found: number, drawOnTie: boolean) => (drawOnTie ? found : found - 1);

/** Vainqueur de la partie : le premier à (bestOf + 1) / 2 manches. */
export function matchWinner(wins: number[], bestOf: number): Seat | null {
  const need = (bestOf + 1) / 2;
  return wins[0] >= need ? 0 : wins[1] >= need ? 1 : null;
}

/** Temps pour chaque essai, duel comme course : au-delà, la manche est perdue. */
export const ATTEMPT_MS = 60_000;

export const MAX_RACERS = 8;
/** Points d'une manche de course, du 1er au 8e ; abandon ou temps écoulé : 0. Retenu après simulation contre le barème F1
 * (parties pliées plus tôt) et 8-7-6… (plus d'égalités, victoires de manche moins payées). */
export const RACE_POINTS = [15, 12, 10, 9, 8, 7, 6, 5];

/** Classement d'une manche de course (sièges, du 1er au dernier ; abandons absents), ou null si des places restent à jouer.
 * Moins d'essais d'abord, puis le plus rapide. Le dernier encore en jeu s'arrête dès qu'il ne peut plus gagner de place. */
export function raceRanking(sides: Side[]): Seat[] | null {
  const seats = sides.map((_, seat) => seat);
  const found = seats
    .filter((s) => !sides[s].gaveUp && sides[s].foundAt !== undefined)
    .sort((a, b) => sides[a].attempts - sides[b].attempts || sides[a].foundAt! - sides[b].foundAt!);
  const playing = seats.filter((s) => !sides[s].gaveUp && sides[s].foundAt === undefined);
  if (playing.length > 1) return null;
  const last = found.at(-1);
  // À égalité d'essais il passerait après : il lui faut strictement moins que le moins bon de ceux qui ont trouvé.
  if (playing.length && last !== undefined && sides[playing[0]].attempts + 1 < sides[last].attempts) return null;
  return [...found, ...playing];
}

/** Classement général : points, puis le plus de 1res places, de 2es, etc., puis la meilleure place à la dernière manche. */
export function standings(rankings: Seat[][], players: number): { seat: Seat; points: number }[] {
  const rows = Array.from({ length: players }, (_, seat) => {
    const places = rankings.map((r) => r.indexOf(seat)); // -1 : abandon
    return {
      seat,
      points: places.reduce((sum, p) => sum + (RACE_POINTS[p] ?? 0), 0),
      counts: RACE_POINTS.map((_, place) => places.filter((p) => p === place).length),
      last: places.at(-1) ?? -1,
    };
  });
  const rank = (place: number) => (place < 0 ? players : place);
  return rows
    .sort((a, b) => b.points - a.points || b.counts.map((n, i) => n - a.counts[i]).find(Boolean) || rank(a.last) - rank(b.last) || a.seat - b.seat)
    .map(({ seat, points }) => ({ seat, points }));
}

/** Sans 0/O, 1/I/L : un code qu'on peut dicter. */
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const isCode = (s: string) => /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/.test(s);

/** Code de salon aléatoire (tirage sans biais : on rejette les octets au-delà du dernier multiple de 31). */
export function newCode(): string {
  let code = "";
  const limit = 256 - (256 % CODE_ALPHABET.length);
  while (code.length < 8) {
    for (const byte of crypto.getRandomValues(new Uint8Array(16))) {
      if (byte < limit && code.length < 8) code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
    }
  }
  return code;
}

export const MAX_UNIVERSES = 5;
export const BEST_OF = [3, 5, 7, 9];
/** Nombre de manches d'une course. */
export const RACE_ROUNDS = [3, 5, 7, 10];

/** Corps de création d'un salon ; null si douteux. race : course, bestOf est alors le nombre de manches. */
export function parseCreate(body: unknown, slugs: Set<string>): { slugs: string[]; race: boolean; bestOf: number; drawOnTie: boolean; pseudo: string; gen?: number } | null {
  const { slugs: chosen, race = false, bestOf, drawOnTie = true, pseudo, gen } = (body ?? {}) as Record<string, unknown>;
  if (!Array.isArray(chosen) || chosen.length < 1 || chosen.length > MAX_UNIVERSES) return null;
  if (!chosen.every((s) => typeof s === "string" && slugs.has(s)) || new Set(chosen).size !== chosen.length) return null;
  if (typeof race !== "boolean" || !(race ? RACE_ROUNDS : BEST_OF).includes(bestOf as number) || typeof drawOnTie !== "boolean") return null;
  if (gen !== undefined && !isGen(gen)) return null;
  const p = parsePseudo(pseudo);
  return p ? { slugs: chosen as string[], race, bestOf: bestOf as number, drawOnTie, pseudo: p, ...(gen !== undefined && { gen }) } : null;
}

/** Pseudo d'invité : même règle que celui d'un compte. */
export function parsePseudo(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const p = raw.normalize("NFC").trim();
  return isValidPseudo(p) ? p : null;
}

/** Pseudo proposé : ce qui a été tapé (même vide), sinon celui du compte, sinon le dernier utilisé en versus. */
export const defaultPseudo = (typed: string | null, account: string | null | undefined, stored: string) =>
  typed ?? (account || stored);

/** Persos à tirer dans un univers : tout son calendrier (ou celui du palier), jumeaux exclus puisqu'ils n'y sont pas. Les jours
 * passés seuls en donneraient trop peu, et une réponse à venir ne se reconnaît pas parmi tous. Jamais celle du jour, d'aucun palier. */
export function drawable(def: Pick<GameDef, "schedule" | "genSchedules">, today: string, gen?: number): string[] {
  const todays = new Set([def.schedule, ...Object.values(def.genSchedules ?? {})].map((s) => answerId(s, today)));
  return [...new Set((def.genSchedules?.[gen ?? 0] ?? def.schedule).days)].filter((id) => !todays.has(id));
}
