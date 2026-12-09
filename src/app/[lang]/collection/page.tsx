import { lang } from "next/root-params";
import { CollectionIndex } from "@/components/collection";
import { games } from "@/games";
import { featuredCharacters } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

export async function generateMetadata() {
  const t = dictionaries[(await lang()) as Locale];
  return { title: t.collectionTitle, description: t.collectionText };
}

export default async function CollectionPage() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  const universes = games.map((g) => ({
    slug: g.slug,
    title: g.title,
    accent: g.accent,
    start: g.schedule.start,
    total: g.characters.length,
    image: featuredCharacters(g, locale)[0]?.image,
  }));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-12 pt-10 sm:pt-14">
      <header className="flex flex-col gap-4">
        <h1 className="headline text-6xl sm:text-7xl">{t.collectionTitle}</h1>
        <p className="max-w-xl text-lg text-muted">{t.collectionText}</p>
      </header>
      <CollectionIndex universes={universes} lang={locale} />
    </main>
  );
}
