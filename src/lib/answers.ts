import { getGame } from "@/games";
import { answerId, isPlayable, localizeGame, type Game } from "@/lib/game";
import type { Locale } from "@/lib/i18n";

// Les verdicts se calculent sur les valeurs traduites, comme dans la page : un jeu traduit par langue, gardé en mémoire.
const localized = new Map<string, Game>();

/** Jeu traduit et réponse d'un jour jouable ; null si l'univers ou le jour n'existe pas (ou pas encore). */
export function puzzle(slug: string, day: string, lang: Locale): { game: Game; answer: string } | null {
  const def = getGame(slug);
  if (!def || !isPlayable(day, def.schedule.start)) return null;
  const answer = answerId(def.schedule, day);
  if (!answer) return null;
  const key = `${slug}:${lang}`;
  if (!localized.has(key)) localized.set(key, localizeGame(def, lang));
  return { game: localized.get(key)!, answer };
}
