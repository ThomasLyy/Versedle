import { getGame } from "@/games";
import { featuredCharacters } from "@/lib/game";
import { dictionaries, locales, type Locale } from "@/lib/i18n";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Versedle";
export const size = ogSize;
export const contentType = "image/png";

/** Univers connus, de catégories différentes. */
const FACES = ["pokemon", "naruto", "genshin", "star-wars"];

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Image de partage du site, héritée par toutes les pages hors univers. Sans nombre d'univers : les applis gardent l'image en cache tant que ce fichier ne change pas. */
export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Locale; // validé par le layout
  const t = dictionaries[lang];
  return ogImage({
    title: t.homeTitle,
    text: t.ogTag,
    accent: "#ffd400",
    images: FACES.flatMap((slug) => featuredCharacters(getGame(slug)!, lang).slice(0, 1).map((c) => c.image)),
  });
}
