import { isDay, parsePlay } from "./game.ts";
import type { Entry } from "./sync.ts";

export const MAX_ENTRIES = 20_000; // ~ 40 univers × 1 an et demi : au-delà, ce n'est pas un vrai joueur
export const MAX_GUESSES = 500;
export const MAX_BODY_BYTES = 2_000_000;

/** Parties envoyées par le navigateur ; null si un seul élément est douteux (rien n'est alors écrit). */
export function parseEntries(body: unknown, today: string, slugs: Set<string>): Entry[] | null {
  const entries = (body as { entries?: unknown } | null)?.entries;
  if (!Array.isArray(entries) || entries.length > MAX_ENTRIES) return null;
  const out: Entry[] = [];
  for (const e of entries) {
    const { slug, day, play: raw } = (e ?? {}) as Record<string, unknown>;
    if (typeof slug !== "string" || !slugs.has(slug)) return null;
    if (typeof day !== "string" || !isDay(day) || day > today) return null;
    const play = parsePlay(raw);
    if (!play || play.guesses.length > MAX_GUESSES || [...play.guesses, play.revealed ?? ""].some((g) => g.length > 200)) return null;
    out.push({ slug, day, play });
  }
  return out;
}
