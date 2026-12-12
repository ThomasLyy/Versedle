import { Suspense } from "react";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { Archive } from "@/components/archive";
import { BackLink, PageHeader } from "@/components/ui";
import { games, getGame } from "@/games";
import { localize, localizeGame } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export function generateStaticParams() {
  return games.map((g) => ({ game: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[game]/archive">) {
  const game = getGame((await params).game);
  const locale = (await lang()) as Locale;
  if (!game) return {};
  const t = dictionaries[locale];
  const title = localize(game.title, locale);
  return { title: `${t.archive} · ${title}`, description: t.archiveDescription(title), alternates: alternates(locale, `/${game.slug}/archive`) };
}

export default async function ArchivePage({ params }: PageProps<"/[lang]/[game]/archive">) {
  const locale = (await lang()) as Locale; // validé par le layout
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pb-8 pt-6">
      <Suspense fallback={<div aria-hidden className="h-40 bg-surface" />}>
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
      <BackLink href={`/${locale}/${game.slug}`}>{game.title}</BackLink>
      <PageHeader eyebrow={game.title} title={t.archive} text={t.archiveText} bar />
      <Archive slug={game.slug} start={game.start} people={people} lang={locale} />
    </div>
  );
}
