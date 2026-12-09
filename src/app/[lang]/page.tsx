import Link from "next/link";
import { lang } from "next/root-params";
import { Countdown } from "@/components/daily";
import { games } from "@/games";
import { featuredCharacters } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

// Tout est calculé depuis `games` : ajouter ou retirer un jeu ne demande rien ici.
const HERO_GRADIENT = `linear-gradient(90deg, ${games.map((g) => g.accent).join(", ")})`;
const MOSAIC_TILES = 10; // 2 lignes de 5

/** Accueil : présente le concept, le bouton Jouer mène à la liste des univers (/games). */
export default async function Home() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  const cards = games.map((g) => ({ g, featured: featuredCharacters(g, locale) }));
  // Mosaïque du hero : le 1er visage de chaque jeu, puis le 2e…, jusqu'à 10 cases.
  const mosaic = [0, 1, 2, 3, 4]
    .flatMap((k) => cards.flatMap(({ g, featured }) => (featured[k] ? [{ ...featured[k], accent: g.accent }] : [])))
    .slice(0, MOSAIC_TILES);
  const play = (
    <Link
      href={`/${locale}/games`}
      className="flex min-h-12 w-fit items-center gap-2 rounded-full bg-text px-7 text-base font-semibold text-ink transition hover:gap-3 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
    >
      {t.play}
      <span aria-hidden>→</span>
    </Link>
  );

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-5 pb-8 pt-12 sm:pt-20">
      <section className="grid items-center gap-10 md:grid-cols-[1.5fr_1fr]">
        <div className="enter flex flex-col gap-6">
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
            <span className="block">{t.heroTitle}</span>
            <span className="block bg-clip-text text-transparent" style={{ backgroundImage: HERO_GRADIENT }}>
              {t.heroAccent(games.length)}
            </span>
          </h1>
          <p className="max-w-md text-base leading-relaxed text-muted">{t.heroText}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {play}
            <Countdown lang={locale} />
          </div>
        </div>
        <ul aria-hidden className="enter grid grid-cols-5 gap-2 sm:gap-3" style={{ "--i": 2 } as React.CSSProperties}>
          {mosaic.map((c) => (
            <li
              key={c.image}
              className="aspect-square overflow-hidden rounded-2xl border border-line bg-surface"
              style={{ boxShadow: `inset 0 -24px 32px -16px ${c.accent}55` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- portraits locaux de 160 px, déjà optimisés */}
              <img src={c.image} alt="" width={160} height={160} className="size-full object-cover" />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how" className="enter flex flex-col gap-5" style={{ "--i": 3 } as React.CSSProperties}>
        <h2 id="how" className="font-display text-2xl font-bold tracking-tight">
          {t.howItWorks}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {t.steps.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5">
              <span aria-hidden className="font-display text-3xl font-bold text-muted/60 tabular-nums">
                {i + 1}
              </span>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="flex flex-wrap gap-x-6 text-sm">
          <Link href={`/${locale}/how-to-play`} className="flex min-h-11 items-center underline underline-offset-4 hover:no-underline">
            {t.fullRules}
          </Link>
          <Link href={`/${locale}/about`} className="flex min-h-11 items-center underline underline-offset-4 hover:no-underline">
            {t.aboutLink}
          </Link>
        </p>
      </section>

      <section className="enter flex flex-col items-center gap-5 rounded-3xl border border-line bg-surface px-6 py-12 text-center" style={{ "--i": 4 } as React.CSSProperties}>
        <h2 className="font-display text-3xl font-bold tracking-tight text-balance">{t.ctaTitle}</h2>
        <p className="max-w-md text-muted">{t.gamesText(games.length)}</p>
        {play}
      </section>
    </main>
  );
}
