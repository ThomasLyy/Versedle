import { answerId, daysBetween, type GameDef, type Schedule } from "./game.ts";
import { isGen } from "./gen.ts";
import { isValidPseudo } from "./pseudo.ts";

export type Seat = 0 | 1;
export type BestOf = 3 | 5 | 7 | 9;
/** Un joueur dans une manche. foundAt : ms depuis le début de la manche, s'il a trouvé. */
export type Side = { attempts: number; foundAt?: number; gaveUp: boolean };
type RoundResult = { done: false } | { done: true; winner: Seat | null }; // null : manche nulle (deux abandons)

const other = (s: Seat): Seat => (s === 0 ? 1 : 0);

/** Issue d'une manche, dès qu'aucun essai futur ne peut plus la changer. Moins d'essais gagne ; à égalité d'essais,
 * drawOnTie (réglage du salon) : manche nulle, sinon le plus rapide. Celui qui n'a pas trouvé joue donc jusqu'au même
 * nombre d'essais que l'autre (manche nulle), ou un de moins (le plus rapide : égaler ne lui servirait à rien). */
export function roundResult(sides: [Side, Side], drawOnTie: boolean): RoundResult {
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
export function matchWinner(wins: [number, number], bestOf: BestOf): Seat | null {
  const need = (bestOf + 1) / 2;
  return wins[0] >= need ? 0 : wins[1] >= need ? 1 : null;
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
export const BEST_OF: BestOf[] = [3, 5, 7, 9];

/** Corps de création d'un salon ; null si douteux. */
export function parseCreate(body: unknown, slugs: Set<string>): { slugs: string[]; bestOf: BestOf; drawOnTie: boolean; pseudo: string; gen?: number } | null {
  const { slugs: chosen, bestOf, drawOnTie = true, pseudo, gen } = (body ?? {}) as Record<string, unknown>;
  if (!Array.isArray(chosen) || chosen.length < 1 || chosen.length > MAX_UNIVERSES) return null;
  if (!chosen.every((s) => typeof s === "string" && slugs.has(s)) || new Set(chosen).size !== chosen.length) return null;
  if (!BEST_OF.includes(bestOf as BestOf) || typeof drawOnTie !== "boolean") return null;
  if (gen !== undefined && !isGen(gen)) return null;
  const p = parsePseudo(pseudo);
  return p ? { slugs: chosen as string[], bestOf: bestOf as BestOf, drawOnTie, pseudo: p, ...(gen !== undefined && { gen }) } : null;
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

/** Persos que le versus peut tirer : réponses des jours déjà passés, pour ne jamais dévoiler celle du jour ni une à venir. */
export function pastAnswers(schedule: Schedule, today: string): string[] {
  const todays = answerId(schedule, today);
  // Les calendriers repassent par les mêmes persos : celui du jour est souvent déjà sorti un jour passé.
  return [...new Set(schedule.days.slice(0, Math.max(0, daysBetween(schedule.start, today))))].filter((id) => id !== todays);
}

/** Persos à tirer dans un univers. Avec un palier : tout le palier (les jours passés en donneraient trop peu), sans les jumeaux,
 * absents de son calendrier, ni la réponse du jour d'aucun palier. */
export function drawable(def: Pick<GameDef, "schedule" | "genSchedules">, today: string, gen?: number): string[] {
  const tier = gen && def.genSchedules?.[gen];
  if (!tier) return pastAnswers(def.schedule, today);
  const todays = new Set([def.schedule, ...Object.values(def.genSchedules!)].map((s) => answerId(s, today)));
  return [...new Set(tier.days)].filter((id) => !todays.has(id));
}
