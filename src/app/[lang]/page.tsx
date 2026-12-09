import Link from "next/link";
import { lang } from "next/root-params";
import { Countdown, TodayStatus } from "@/components/daily";
import { GameGrid } from "@/components/game-grid";
import { games } from "@/games";
import { featuredCharacters, localize } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

// Tout est calculé depuis `games` : ajouter ou retirer un jeu ne demande rien ici.
const HERO_GRADIENT = `linear-gradient(90deg, ${games.map((g) => g.accent).join(", ")})`;
const MOSAIC_TILES = 10; // 2 lignes de 5

export default async function Home() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  const cards = games.map((g) => ({
    g,
    featured: featuredCharacters(g, locale),
  }));
  // Mosaïque du hero : le 1er visage de chaque jeu, puis le 2e…, jusqu'à 10 cases.
  const mosaic = [0, 1, 2, 3, 4]
    .flatMap((k) =>
      cards.flatMap(({ g, featured }) =>
        featured[k] ? [{ ...featured[k], accent: g.accent }] : [],
      ),
    )
    .slice(0, MOSAIC_TILES);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-14 px-5 pb-8 pt-12 sm:pt-16">
      <section className="grid items-center gap-10 md:grid-cols-[1.5fr_1fr]">
        <div className="enter flex flex-col gap-5">
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
            <span className="block">{t.heroTitle}</span>
            <span
              className="block bg-clip-text text-transparent"
              style={{ backgroundImage: HERO_GRADIENT }}
            >
              {t.heroAccent(games.length)}
            </span>
          </h1>
          <p className="max-w-md text-base leading-relaxed text-muted">
            {t.heroText}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href="#universes"
              className="flex min-h-11 items-center gap-1.5 rounded-full bg-text px-5 text-sm font-semibold text-ink transition hover:gap-2.5 active:scale-95"
            >
              {t.pickUniverse}
              <span aria-hidden>↓</span>
            </a>
            <Countdown lang={locale} />
          </div>
        </div>
        <ul
          aria-hidden
          className="enter grid grid-cols-5 gap-2 sm:gap-3"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          {mosaic.map((c) => (
            <li
              key={c.image}
              className="aspect-square overflow-hidden rounded-2xl border border-line bg-surface"
              style={{ boxShadow: `inset 0 -24px 32px -16px ${c.accent}55` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- portraits locaux de 160 px, déjà optimisés */}
              <img
                src={c.image}
                alt=""
                width={160}
                height={160}
                className="size-full object-cover"
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-5">
        <h2 id="how" className="font-display text-2xl font-bold tracking-tight">
          {t.howItWorks}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {t.steps.map((s, i) => (
            <li
              key={s.title}
              className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5"
            >
              <span
                aria-hidden
                className="font-display text-3xl font-bold text-muted/60 tabular-nums"
              >
                {i + 1}
              </span>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="flex flex-wrap gap-x-6 text-sm">
          <Link
            href={`/${locale}/how-to-play`}
            className="flex min-h-11 items-center underline underline-offset-4 hover:no-underline"
          >
            {t.fullRules}
          </Link>
          <Link
            href={`/${locale}/about`}
            className="flex min-h-11 items-center underline underline-offset-4 hover:no-underline"
          >
            {t.aboutLink}
          </Link>
        </p>
      </section>

      <section id="universes" className="scroll-mt-6">
        <GameGrid
          lang={locale}
          items={cards.map(({ g, featured }) => ({
            slug: g.slug,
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
