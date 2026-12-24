import { getGame } from "@/games";
import { answerId, isPlayable, localizeGame, type Game } from "@/lib/game";
import { limitGame } from "@/lib/gen";
import type { Locale } from "@/lib/i18n";

// Les verdicts se calculent sur les valeurs traduites, comme dans la page : un jeu traduit par langue, gardé en mémoire.
const localized = new Map<string, Game>();

/** Jeu traduit et réponse d'un jour jouable ; null si l'univers, le palier ou le jour n'existe pas (ou pas encore). */
export function puzzle(slug: string, day: string, lang: Locale, gen?: number): { game: Game; answer: string } | null {
  const def = getGame(slug);
  const schedule = gen ? def?.genSchedules?.[gen] : def?.schedule;
  if (!schedule || !isPlayable(day, schedule.start)) return null;
  const answer = answerId(schedule, day);
  if (!answer) return null;
  return { game: localGame(slug, lang, gen)!, answer };
}

/** Jeu traduit (gardé en mémoire) ; undefined si l'univers n'existe pas ou est masqué. */
export function localGame(slug: string, lang: Locale, gen?: number): Game | undefined {
  const def = getGame(slug);
  if (!def) return undefined;
  const key = `${slug}:${lang}:${gen ?? ""}`;
  if (!localized.has(key)) localized.set(key, limitGame(localizeGame(def, lang), gen));
  return localized.get(key);
}
