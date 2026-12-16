import { lang } from "next/root-params";
import Link from "next/link";
import { CollectionIndex } from "@/components/collection";
import { PageHeader } from "@/components/ui";
import { games } from "@/games";
import { featuredCharacters, localize } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata() {
  const locale = (await lang()) as Locale;
  const t = dictionaries[locale];
  return { title: t.collectionTitle, description: t.collectionText, alternates: alternates(locale, "/collection") };
}

export default async function CollectionPage() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  const universes = games.map((g) => ({
    slug: g.slug,
    title: localize(g.title, locale),
    accent: g.accent,
    start: g.schedule.start,
    total: g.characters.length,
    image: featuredCharacters(g, locale)[0]?.image,
  }));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-12 pt-10 sm:pt-14">
      <PageHeader title={t.collectionTitle} text={t.collectionText} />
      <Link href={`/${locale}/achievements`} className="btn btn-ghost w-fit">
        {t.achievementsAll} ▶
      </Link>
      <CollectionIndex universes={universes} lang={locale} />
    </main>
  );
}
