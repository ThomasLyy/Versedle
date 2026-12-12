import Link from "next/link";
import { lang } from "next/root-params";
import { TodayStatus } from "@/components/daily";
import { GameGrid } from "@/components/game-grid";
import { PageHeader } from "@/components/ui";
import { games } from "@/games";
import { featuredCharacters, localize } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata() {
  const locale = (await lang()) as Locale;
  const t = dictionaries[locale];
  return { title: t.gamesTitle, description: t.gamesText(games.length), alternates: alternates(locale, "/games") };
}

export default async function GamesPage() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-12 pt-10 sm:pt-14">
      <PageHeader title={t.gamesTitle} text={t.gamesText(games.length)} />
      <GameGrid
        lang={locale}
        items={games.map((g, i) => {
          const face = featuredCharacters(g, locale)[0];
          return {
            slug: g.slug,
            title: localize(g.title, locale),
            categories: g.categories,
            card: (
              // Panneau d'écran de sélection : tranche à la couleur du jeu, portrait à droite.
              <Link
                href={`/${locale}/${g.slug}`}
                style={{ "--accent": g.accent } as React.CSSProperties}
                className="cut group relative flex h-44 overflow-hidden bg-surface shadow-[inset_0.9rem_0_0_var(--accent)] transition hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
              >
                {face && (
                  // eslint-disable-next-line @next/next/no-img-element -- portrait local de 160 px
                  <img
                    src={face.image}
                    alt=""
                    width={160}
                    height={160}
                    className="absolute bottom-0 right-0 h-full w-auto object-cover opacity-85 transition duration-300 [mask-image:linear-gradient(to_left,black_55%,transparent)] group-hover:scale-105 group-hover:opacity-100"
                  />
                )}
                <div className="relative flex flex-col justify-between py-4 pl-8 pr-4 [text-shadow:0_2px_12px_rgb(0_0_0/0.85)]">
                  <span aria-hidden className="label text-muted tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h2 className="headline text-4xl">{localize(g.title, locale)}</h2>
                    <span className="label text-xs text-accent">{t.characters(g.characters.length)}</span>
                    <TodayStatus slug={g.slug} lang={locale} />
                  </div>
                </div>
              </Link>
            ),
          };
        })}
      />
    </main>
  );
}
