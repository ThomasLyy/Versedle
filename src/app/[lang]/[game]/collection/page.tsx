import { Suspense } from "react";
import Link from "next/link";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { CollectionGrid } from "@/components/collection";
import { BackLink, PageHeader } from "@/components/ui";
import { games, getGame } from "@/games";
import { localize, localizeGame } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export function generateStaticParams() {
  return games.map((g) => ({ game: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[game]/collection">) {
  const game = getGame((await params).game);
  const locale = (await lang()) as Locale;
  if (!game) return {};
  const t = dictionaries[locale];
  const title = localize(game.title, locale);
  return { title: `${t.collectionTitle} · ${title}`, description: t.collectionDescription(title), alternates: alternates(locale, `/${game.slug}/collection`) };
}

export default async function GameCollectionPage({ params }: PageProps<"/[lang]/[game]/collection">) {
  const locale = (await lang()) as Locale; // validé par le layout
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pb-12 pt-6">
      <Suspense fallback={<div aria-hidden className="h-96 bg-surface" />}>
        <Content params={params} locale={locale} />
      </Suspense>
    </main>
  );
}

async function Content({ params, locale }: { params: PageProps<"/[lang]/[game]/collection">["params"]; locale: Locale }) {
  const def = getGame((await params).game);
  if (!def) notFound();
  const t = dictionaries[locale];
  const game = localizeGame(def, locale);
  const people = game.characters.map(({ id, name, image }) => ({ id, name, image }));
  // Ordre alphabétique, sauf Pokémon : ses données suivent déjà le Pokédex national (formes après leur espèce).
  if (game.slug !== "pokemon") people.sort((a, b) => a.name.localeCompare(b.name, locale));

  return (
    <div style={{ "--accent": game.accent } as React.CSSProperties} className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <BackLink href={`/${locale}/collection`}>{t.collectionTitle}</BackLink>
        <Link href={`/${locale}/${game.slug}`} className="btn btn-accent">
          {t.play} ▶
        </Link>
      </div>
      <PageHeader eyebrow={t.collectionTitle} title={game.title} bar />
      <CollectionGrid slug={game.slug} start={game.start} people={people} lang={locale} />
    </div>
  );
}
