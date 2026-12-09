import Link from "next/link";
import { lang } from "next/root-params";
import { TodayStatus } from "@/components/daily";
import { GameGrid } from "@/components/game-grid";
import { games } from "@/games";
import { featuredCharacters, localize } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

export async function generateMetadata() {
  const t = dictionaries[(await lang()) as Locale];
  return { title: t.gamesTitle, description: t.gamesText(games.length) };
}

export default async function GamesPage() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  const cards = games.map((g) => ({ g, featured: featuredCharacters(g, locale) }));

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 pb-8 pt-10 sm:pt-14">
      <header className="enter flex flex-col gap-3">
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{t.gamesTitle}</h1>
        <p className="max-w-xl text-muted">{t.gamesText(games.length)}</p>
      </header>
      <section>
        <GameGrid
          lang={locale}
          items={cards.map(({ g, featured }) => ({
            slug: g.slug,
            title: g.title,
            categories: g.categories,
            card: (
              <Link
                href={`/${locale}/${g.slug}`}
                style={{ "--accent": g.accent } as React.CSSProperties}
                className="group relative flex h-full min-h-56 flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-line bg-surface p-6 transition duration-200 hover:-translate-y-0.5 hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div
                  aria-hidden
                  className="glow pointer-events-none absolute inset-0"
                />
                {featured[0] && (
                  // eslint-disable-next-line @next/next/no-img-element -- portrait local de 160 px
                  <img
                    src={featured[0].image}
                    alt=""
                    width={160}
                    height={160}
                    className="pointer-events-none absolute -top-2 -right-3 size-28 opacity-50 transition sm:size-40 sm:opacity-90 duration-300 [mask-composite:intersect] [mask-image:linear-gradient(to_left,black_40%,transparent),linear-gradient(to_bottom,black_55%,transparent)] group-hover:scale-[1.03]"
                  />
                )}
                <div className="relative flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                    {t.characters(g.characters.length)}
                  </span>
                  <h2 className="font-display text-2xl font-bold tracking-tight">
                    {g.title}
                  </h2>
                  <p className="max-w-[16rem] text-sm text-muted">
                    {localize(g.description, locale)}
                  </p>
                </div>
                <div className="relative flex items-end justify-between gap-4">
                  <div className="flex flex-col gap-3">
                    <div className="flex -space-x-2.5">
                      {featured.slice(1).map((c) => (
                        // eslint-disable-next-line @next/next/no-img-element -- portraits locaux de 160 px
                        <img
                          key={c.image}
                          src={c.image}
                          alt={c.name}
                          width={40}
                          height={40}
                          className="size-10 rounded-full border-2 border-surface bg-surface-2 object-cover"
                        />
                      ))}
                    </div>
                    <TodayStatus slug={g.slug} lang={locale} />
                  </div>
                  <span className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-ink transition group-hover:gap-2.5 group-active:scale-95">
                    {t.play}
                    <span aria-hidden>→</span>
                  </span>
                </div>
              </Link>
            ),
          }))}
        />
      </section>
    </main>
  );
}
