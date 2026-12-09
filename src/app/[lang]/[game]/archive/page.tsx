import { Suspense } from "react";
import Link from "next/link";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { Archive } from "@/components/archive";
import { games, getGame } from "@/games";
import { localizeGame } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

export function generateStaticParams() {
  return games.map((g) => ({ game: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[game]/archive">) {
  const game = getGame((await params).game);
  const t = dictionaries[(await lang()) as Locale];
  return { title: game ? `${t.archive} · ${game.title}` : undefined };
}

export default async function ArchivePage({ params }: PageProps<"/[lang]/[game]/archive">) {
  const locale = (await lang()) as Locale; // validé par le layout
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pb-8 pt-6">
      <Suspense fallback={<div aria-hidden className="h-40 rounded-3xl border border-line bg-surface" />}>
        <ArchiveContent params={params} locale={locale} />
      </Suspense>
    </main>
  );
}

async function ArchiveContent({ params, locale }: { params: PageProps<"/[lang]/[game]/archive">["params"]; locale: Locale }) {
  const def = getGame((await params).game);
  if (!def) notFound();
  const t = dictionaries[locale];
  const game = localizeGame(def, locale);
  const people = game.characters.map(({ id, name, image }) => ({ id, name, image }));

  return (
    <div style={{ "--accent": game.accent } as React.CSSProperties} className="flex flex-col gap-6">
      <Link
        href={`/${locale}/${game.slug}`}
        className="flex min-h-11 w-fit items-center rounded-full text-sm text-muted transition hover:-translate-x-0.5 hover:text-text"
      >
        ← {game.title}
      </Link>
      <header className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">{game.title}</span>
        <h1 className="font-display text-4xl font-bold tracking-tight">{t.archive}</h1>
        <p className="text-muted">{t.archiveText}</p>
      </header>
      <Archive slug={game.slug} start={game.schedule.start} people={people} lang={locale} />
    </div>
  );
}
