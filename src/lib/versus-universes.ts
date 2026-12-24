import { games } from "@/games";
import { featuredCharacters, localize } from "@/lib/game";
import type { Locale } from "@/lib/i18n";
import type { UniverseCard } from "@/components/versus";

/** Univers proposés au versus, avec un portrait chacun. */
export const versusUniverses = (locale: Locale): UniverseCard[] =>
  games.map((g) => ({ slug: g.slug, title: localize(g.title, locale), accent: g.accent, gens: !!g.genSchedules, image: featuredCharacters(g, locale)[0]?.image }));
