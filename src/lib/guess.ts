import { compare, isDay, REVEAL_AFTER, type Game, type Verdict } from "./game.ts";
import { isGen } from "./gen.ts";
import { hasLocale, type Locale } from "./i18n.ts";

export type GuessRequest = { game: string; day: string; lang: Locale; guesses: string[]; reveal?: boolean; gen?: number };
/** Pourquoi la partie compte ou non au classement du jour (seulement pour un joueur connecté sur l'énigme du jour). */
export type RankState = "ranked" | "not-signed-in" | "started-signed-out" | "past" | "revealed" | "limited";
/** guesses : la liste du serveur, quand elle diffère de celle envoyée (joueur connecté : le serveur fait foi). */
export type GuessResponse = { rows: Verdict[][]; won: boolean; answer?: string; ranked?: RankState; guesses?: string[] };

export const MAX_GUESSES = 500;
/** Longueur maximale d'un id de perso reçu d'un client. */
export const MAX_ID = 200;

/** Corps de POST /api/guess ; null si douteux. */
export function parseGuessRequest(body: unknown): GuessRequest | null {
  const { game, day, lang, guesses, reveal, gen } = (body ?? {}) as Record<string, unknown>;
  if (typeof game !== "string" || typeof day !== "string" || !isDay(day) || typeof lang !== "string" || !hasLocale(lang)) return null;
  if (!Array.isArray(guesses) || guesses.length > MAX_GUESSES || !guesses.every((g) => typeof g === "string" && g.length <= MAX_ID)) return null;
  if (new Set(guesses).size !== guesses.length) return null;
  if (reveal !== undefined && typeof reveal !== "boolean") return null;
  if (gen !== undefined && !isGen(gen)) return null;
  return { game, day, lang, guesses, ...(reveal && { reveal }), ...(gen !== undefined && { gen }) };
}

/** Couleurs de chaque essai. La réponse ne sort qu'à la victoire, ou à une révélation permise. null si un essai est invalide. */
export function evaluate(game: Game, answerId: string, req: GuessRequest, today: string): GuessResponse | null {
  const byId = new Map(game.characters.map((c) => [c.id, c]));
  const answer = byId.get(answerId);
  if (!answer) return null;
  const won = req.guesses.at(-1) === answerId;
  // Un essai après la réponse trouvée, ou un id inconnu : la liste ne vient pas du jeu.
  if (req.guesses.slice(0, -1).includes(answerId) || req.guesses.some((g) => !byId.has(g))) return null;
  const rows = req.guesses.map((g) => game.attributes.map((a) => compare(a, byId.get(g)!, answer)));
  const canReveal = req.reveal && (req.day < today || req.guesses.length >= REVEAL_AFTER);
  return { rows, won, ...((won || canReveal) && { answer: answerId }) };
}

/** Énigme du jour, ou celle de demain demandée par une horloge en avance juste avant minuit (puzzle() refuse au-delà de 5 min) :
 * sans ça, le premier essai d'après minuit ne compterait pas et la partie serait vue comme commencée sans compte. */
export const isRankedDay = (day: string, today: string) => day >= today;
