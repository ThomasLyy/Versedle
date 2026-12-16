import { Suspense } from "react";
import Link from "next/link";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { LeaderboardView } from "@/components/leaderboard";
import { BackLink, PageHeader } from "@/components/ui";
import { games, getGame } from "@/games";
import { localize } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export function generateStaticParams() {
  return games.map((g) => ({ game: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[game]/leaderboard">) {
  const game = getGame((await params).game);
  const locale = (await lang()) as Locale;
  if (!game) return {};
  const t = dictionaries[locale];
  const title = localize(game.title, locale);
  return {
    title: `${t.leaderboardTitle} · ${title}`,
    description: t.leaderboardDescription(title),
    alternates: alternates(locale, `/${game.slug}/leaderboard`),
  };
}

export default async function LeaderboardPage({ params }: PageProps<"/[lang]/[game]/leaderboard">) {
  const locale = (await lang()) as Locale; // validé par le layout
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pb-12 pt-6">
      <Suspense fallback={<div aria-hidden className="h-96 bg-surface" />}>
        <Content params={params} locale={locale} />
      </Suspense>
    </main>
  );
}

async function Content({ params, locale }: { params: PageProps<"/[lang]/[game]/leaderboard">["params"]; locale: Locale }) {
  const def = getGame((await params).game);
  if (!def) notFound();
  const t = dictionaries[locale];
  const title = localize(def.title, locale);
  // Le classement est lu dans le navigateur : la page reste prérendue.
  return (
    <div style={{ "--accent": def.accent } as React.CSSProperties} className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <BackLink href={`/${locale}/${def.slug}`}>{title}</BackLink>
        <Link href={`/${locale}/${def.slug}`} className="btn btn-accent">
          {t.play} ▶
        </Link>
      </div>
      <PageHeader eyebrow={t.leaderboardTitle} title={title} text={t.leaderboardText} bar />
      <LeaderboardView slug={def.slug} lang={locale} />
    </div>
  );
}
