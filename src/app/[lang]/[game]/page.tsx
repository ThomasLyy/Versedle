import { Suspense } from "react";
import Link from "next/link";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { CharacterGame } from "@/components/character-game";
import { Countdown } from "@/components/daily";
import { games, getGame } from "@/games";
import { featuredCharacters, localizeGame } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export function generateStaticParams() {
  return games.map((g) => ({ game: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[game]">) {
  const game = getGame((await params).game);
  return { title: game?.title };
}

// params est lu dans GameContent, sous Suspense : le reste de la page est partagé entre jeux (navigation instantanée).
export default async function GamePage({ params }: PageProps<"/[lang]/[game]">) {
  const locale = (await lang()) as Locale; // validé par le layout

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pb-8 pt-6">
      <Link
        href={`/${locale}/games`}
        className="flex min-h-11 w-fit items-center rounded-full text-sm text-muted transition hover:-translate-x-0.5 hover:text-text"
      >
        {dictionaries[locale].allGames}
      </Link>
      <Suspense
        fallback={
          <div aria-hidden className="h-40 rounded-3xl border border-line bg-surface" />
        }
      >
        <GameContent params={params} locale={locale} />
      </Suspense>
    </main>
  );
}

async function GameContent({ params, locale }: { params: PageProps<"/[lang]/[game]">["params"]; locale: Locale }) {
  const def = getGame((await params).game);
  if (!def) notFound();
  const game = localizeGame(def, locale);
  const featured = featuredCharacters(def, locale);

  return (
    <div style={{ "--accent": game.accent } as React.CSSProperties} className="flex flex-col gap-8">
      <header className="enter relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-8 sm:px-10">
        <div aria-hidden className="glow pointer-events-none absolute inset-0" />
        <div aria-hidden className="pointer-events-none absolute -right-6 bottom-0 hidden gap-1 lg:flex">
          {featured.slice(0, 3).map((c, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- portraits locaux de 160 px
            <img
              key={c.image}
              src={c.image}
              alt=""
              width={160}
              height={160}
              className="size-32 [mask-image:linear-gradient(to_top,transparent,black_35%)]"
              style={{ opacity: 1 - i * 0.25 }}
            />
          ))}
        </div>
        <div className="relative flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">{SITE.name}</span>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{game.title}</h1>
          <p className="max-w-md text-muted">{game.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1">
            <Countdown lang={locale} />
            <Link
              href={`/${locale}/${game.slug}/archive`}
              className="flex min-h-11 items-center text-sm font-semibold text-accent hover:underline"
            >
              {dictionaries[locale].archive} →
            </Link>
          </div>
        </div>
      </header>
      {/* ?day= n'est lu que dans le navigateur : seul le plateau attend, l'en-tête reste prérendu. */}
      <Suspense fallback={<div aria-hidden className="h-16 rounded-2xl border border-line bg-surface" />}>
        <CharacterGame game={game} lang={locale} />
      </Suspense>
    </div>
  );
}
