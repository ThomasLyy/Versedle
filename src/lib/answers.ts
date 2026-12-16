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
  return { game: localGame(slug, lang)!, answer };
}

/** Jeu traduit (gardé en mémoire) ; undefined si l'univers n'existe pas ou est masqué. */
export function localGame(slug: string, lang: Locale): Game | undefined {
  const def = getGame(slug);
  if (!def) return undefined;
  const key = `${slug}:${lang}`;
  if (!localized.has(key)) localized.set(key, localizeGame(def, lang));
  return localized.get(key);
}
