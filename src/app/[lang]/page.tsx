import Link from "next/link";
import { lang } from "next/root-params";
import { Countdown } from "@/components/daily";
import { games } from "@/games";
import { featuredCharacters } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

// Tout est calculé depuis `games` : ajouter ou retirer un jeu ne demande rien ici.
const GRID = 18; // écran de sélection : 3 lignes de 6
const PICKED = 7; // la case « P1 »

/** Accueil : un écran de sélection de personnage, le bouton mène à la liste des univers (/games). */
export default async function Home() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  // Le 1er visage de chaque jeu, puis le 2e…, pour mélanger les univers.
  const faces = [0, 1, 2, 3, 4]
    .flatMap((k) =>
      games.flatMap((g) => {
        const f = featuredCharacters(g, locale)[k];
        return f ? [{ ...f, accent: g.accent, game: g.title }] : [];
      }),
    )
    .slice(0, GRID);
  const picked = faces[PICKED];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-5 pb-12 pt-10 sm:pt-16">
      <section className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-7">
          <p className="cut-sm w-fit bg-brand px-3 py-1 text-sm font-bold uppercase tracking-wide text-ink">{t.heroTag(games.length)}</p>
          <h1 className="headline text-7xl sm:text-8xl">
            {t.heroLines.map((line, i) => (
              <span key={line} className={`block ${i === t.heroLines.length - 1 ? "text-brand" : ""}`}>
                {line}
              </span>
            ))}
          </h1>
          <p className="max-w-md text-lg text-muted">{t.heroText}</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link
              href={`/${locale}/games`}
              className="cut flex min-h-14 w-fit items-center gap-4 bg-text px-8 text-ink transition hover:bg-brand focus-visible:bg-brand focus-visible:outline-none"
            >
              <span className="headline text-2xl">{t.start}</span>
              <span aria-hidden className="text-sm font-bold">▶</span>
            </Link>
            <Countdown lang={locale} />
          </div>
        </div>
        <figure aria-hidden className="flex flex-col gap-4">
          <ul className="grid grid-cols-6 gap-1.5">
            {faces.map((f, i) => (
              <li
                key={f.image}
                className={`cut-sm relative aspect-square bg-surface ${i === PICKED ? "z-10 scale-110 bg-brand p-1" : "opacity-75"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- portraits locaux de 160 px, déjà optimisés */}
                <img src={f.image} alt="" width={160} height={160} className="cut-sm size-full object-cover" style={{ borderBottom: `4px solid ${f.accent}` }} />
                {i === PICKED && <span className="absolute left-1 top-1 bg-brand px-1.5 text-xs font-black text-ink">P1</span>}
              </li>
            ))}
          </ul>
          {picked && (
            <figcaption className="text-right text-sm font-bold uppercase tracking-widest text-brand">
              {picked.name} · {picked.game}
            </figcaption>
          )}
        </figure>
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-8">
        <h2 id="how" className="headline text-5xl">
          {t.howItWorks}
        </h2>
        <ol className="grid gap-8 sm:grid-cols-3">
          {t.steps.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-2 border-l-4 border-brand pl-4">
              <span aria-hidden className="headline text-4xl text-brand tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-lg font-bold uppercase">{s.title}</h3>
              <p className="leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="flex flex-wrap gap-x-6 text-sm font-semibold">
          <Link href={`/${locale}/how-to-play`} className="flex min-h-11 items-center underline decoration-brand decoration-2 underline-offset-4 hover:text-brand">
            {t.fullRules}
          </Link>
          <Link href={`/${locale}/about`} className="flex min-h-11 items-center underline decoration-brand decoration-2 underline-offset-4 hover:text-brand">
            {t.aboutLink}
          </Link>
        </p>
      </section>

      <section aria-labelledby="collection" className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-5">
          <h2 id="collection" className="headline text-5xl">
            {t.collectionTeaser}
          </h2>
          <p className="max-w-md text-lg text-muted">{t.collectionText}</p>
          <Link
            href={`/${locale}/collection`}
            className="cut flex min-h-12 w-fit items-center gap-3 bg-surface-2 px-7 font-bold uppercase transition hover:bg-brand hover:text-ink focus-visible:bg-brand focus-visible:text-ink focus-visible:outline-none"
          >
            {t.collectionTitle} <span aria-hidden>▶</span>
          </Link>
        </div>
        {/* Aperçu : quelques persos trouvés parmi des cases encore vides. */}
        <ul aria-hidden className="grid grid-cols-8 gap-1.5">
          {Array.from({ length: 24 }, (_, i) => {
            const f = i % 5 === 1 ? faces[i % faces.length] : undefined;
            return (
              <li key={i} className="cut-sm grid aspect-square place-items-center bg-surface">
                {f ? (
                  // eslint-disable-next-line @next/next/no-img-element -- portraits locaux de 160 px
                  <img src={f.image} alt="" width={160} height={160} className="size-full object-cover" />
                ) : (
                  <span className="headline text-2xl text-muted/40">?</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
