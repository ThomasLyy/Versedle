import { notFound } from "next/navigation";
import { games, getGame } from "@/games";
import { featuredCharacters, localize } from "@/lib/game";
import { dictionaries, locales, type Locale } from "@/lib/i18n";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Versedle";
export const size = ogSize;
export const contentType = "image/png";

// Contrairement aux pages, une route d'image n'hérite pas des langues du layout.
export function generateStaticParams() {
  return locales.flatMap((lang) => games.map((g) => ({ lang, game: g.slug })));
}

/** Image de partage d'un univers, héritée par son historique et sa collection. */
export default async function Image({ params }: { params: Promise<{ lang: string; game: string }> }) {
  const { lang, game: slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  const locale = lang as Locale; // validé par le layout
  return ogImage({
    title: localize(game.title, locale),
    text: dictionaries[locale].homeTitle,
    accent: game.accent,
    images: featuredCharacters(game, locale).map((c) => c.image),
  });
}
