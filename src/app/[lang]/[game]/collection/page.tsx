import { Suspense } from "react";
import Link from "next/link";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { CollectionGrid } from "@/components/collection";
import { games, getGame } from "@/games";
import { localizeGame } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

export function generateStaticParams() {
  return games.map((g) => ({ game: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[game]/collection">) {
  const game = getGame((await params).game);
  const t = dictionaries[(await lang()) as Locale];
  return { title: game ? `${t.collectionTitle} · ${game.title}` : undefined };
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
  const back = "flex min-h-11 items-center text-sm font-semibold uppercase tracking-wide text-muted transition hover:text-text";

  return (
    <div style={{ "--accent": game.accent } as React.CSSProperties} className="flex flex-col gap-8">
      <nav className="flex flex-wrap gap-x-6">
        <Link href={`/${locale}/collection`} className={back}>
          ← {t.collectionTitle}
        </Link>
        <Link href={`/${locale}/${game.slug}`} className={back}>
          {game.title} ▶
        </Link>
      </nav>
      <header className="flex flex-col gap-3 border-l-8 border-accent pl-5">
        <span className="text-sm font-bold uppercase tracking-widest text-accent">{t.collectionTitle}</span>
        <h1 className="headline text-6xl sm:text-7xl">{game.title}</h1>
      </header>
      <CollectionGrid slug={game.slug} start={game.schedule.start} people={people} lang={locale} />
    </div>
  );
}
