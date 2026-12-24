import { Suspense } from "react";
import Link from "next/link";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { CharacterGame } from "@/components/character-game";
import { BackLink } from "@/components/ui";
import { Countdown } from "@/components/daily";
import { achievementUniverses, games, getGame } from "@/games";
import { featuredCharacters, localize, localizeGame } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export function generateStaticParams() {
  return games.map((g) => ({ game: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[game]">) {
  const game = getGame((await params).game);
  const locale = (await lang()) as Locale;
  if (!game) return {};
  return {
    title: dictionaries[locale].gameTitle(localize(game.title, locale)),
    description: localize(game.description, locale),
    alternates: alternates(locale, `/${game.slug}`),
  };
}

// params est lu dans GameContent, sous Suspense : le reste de la page est partagé entre jeux (navigation instantanée).
export default async function GamePage({ params }: PageProps<"/[lang]/[game]">) {
  const locale = (await lang()) as Locale; // validé par le layout

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pb-8 pt-6">
      <BackLink href={`/${locale}/games`}>{dictionaries[locale].allGames}</BackLink>
      <Suspense fallback={<div aria-hidden className="h-52 bg-surface" />}>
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
  const t = dictionaries[locale];
  const nav = "btn btn-ghost w-full justify-center border-b-2 border-accent sm:w-fit";

  return (
    <div style={{ "--accent": game.accent } as React.CSSProperties} className="flex flex-col gap-8">
      <header className="relative overflow-hidden bg-surface py-7 pl-8 pr-6 shadow-[inset_0.9rem_0_0_var(--accent)] sm:pl-12">
        {/* Les persos phares en file, comme les adversaires d'un mode arcade. */}
        <div aria-hidden className="pointer-events-none absolute bottom-0 right-0 hidden h-full lg:flex">
          {featured.slice(0, 3).map((c, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- portraits locaux de 160 px
            <img
              key={c.image}
              src={c.image}
              alt=""
              width={160}
              height={160}
              className="h-full w-auto object-cover [mask-image:linear-gradient(to_left,black_60%,transparent)]"
              style={{ opacity: 0.4 + i * 0.25 }}
            />
          ))}
        </div>
        <div className="relative flex flex-col gap-3 [text-shadow:0_2px_12px_rgb(0_0_0/0.85)]">
          <span className="label text-accent">{t.characters(def.characters.length)}</span>
          <h1 className="headline text-[min(12.5vw,3.75rem)] sm:text-7xl">{game.title}</h1>
          <div className="mt-1">
            <Countdown lang={locale} />
          </div>
        </div>
      </header>
      {/* Sous la bannière, et non dedans : les portraits ne les cachent plus. */}
      <nav className="-mt-5 grid grid-cols-2 gap-3 sm:flex">
        <Link href={`/${locale}/${game.slug}/archive`} className={nav}>
          {t.archive}
        </Link>
        <Link href={`/${locale}/${game.slug}/collection`} className={nav}>
          {t.collectionTitle}
        </Link>
        <Link href={`/${locale}/${game.slug}/leaderboard`} className={`${nav} col-span-2`}>
          {t.leaderboardTitle}
        </Link>
      </nav>
      {/* ?day= n'est lu que dans le navigateur : seul le plateau attend, l'en-tête reste prérendu. */}
      <Suspense fallback={<div aria-hidden className="h-16 bg-surface" />}>
        <CharacterGame game={game} lang={locale} universes={achievementUniverses} />
      </Suspense>
    </div>
  );
}
