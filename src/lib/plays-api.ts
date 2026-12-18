import { isDay, parsePlay } from "./game.ts";
import { MAX_GUESSES, MAX_ID } from "./guess.ts";
import type { Entry } from "./sync.ts";
import type { VersusResult } from "./achievements.ts";
import { isCode } from "./versus.ts";

export const MAX_ENTRIES = 20_000; // ~ 40 univers × 1 an et demi : au-delà, ce n'est pas un vrai joueur
export const MAX_BODY_BYTES = 2_000_000;
export const MAX_VERSUS = 10_000;

/** Versus finis envoyés avec les parties ; absents : liste vide ; null si un seul est douteux. */
export function parseVersus(body: unknown): VersusResult[] | null {
  const versus = (body as { versus?: unknown } | null)?.versus;
  if (versus === undefined) return [];
  if (!Array.isArray(versus) || versus.length > MAX_VERSUS) return null;
  const out: VersusResult[] = [];
  for (const v of versus) {
    const { code, won } = (v ?? {}) as Record<string, unknown>;
    if (typeof code !== "string" || !isCode(code) || typeof won !== "boolean") return null;
    out.push({ code, won });
  }
  return out;
}

/** Parties envoyées par le navigateur ; null si un seul élément est mal formé (rien n'est alors écrit).
 * Univers masqué depuis, ou jour de demain (horloge en avance juste avant minuit) : partie ignorée, pas tout l'envoi,
 * sinon la synchro et la déconnexion échoueraient pour toujours sur ce navigateur. */
export function parseEntries(body: unknown, today: string, slugs: Set<string>): Entry[] | null {
  const entries = (body as { entries?: unknown } | null)?.entries;
  if (!Array.isArray(entries) || entries.length > MAX_ENTRIES) return null;
  const out: Entry[] = [];
  for (const e of entries) {
    const { slug, day, play: raw } = (e ?? {}) as Record<string, unknown>;
    if (typeof slug !== "string" || typeof day !== "string" || !isDay(day)) return null;
    if (!slugs.has(slug) || day > today) continue;
    const play = parsePlay(raw);
    if (!play || play.guesses.length > MAX_GUESSES || [...play.guesses, play.revealed ?? ""].some((g) => g.length > MAX_ID)) return null;
    out.push({ slug, day, play });
  }
  return out;
}
