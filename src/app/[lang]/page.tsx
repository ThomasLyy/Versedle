import type { Metadata } from "next";
import Link from "next/link";
import { lang } from "next/root-params";
import { Countdown } from "@/components/daily";
import { SelectScreen, type Face } from "@/components/select-screen";
import { games } from "@/games";
import { featuredCharacters, localize } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import { SITE } from "@/lib/site";

// Tout est calculé depuis `games` : ajouter ou retirer un jeu ne demande rien ici.

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await lang()) as Locale;
  const t = dictionaries[locale];
  return { title: { absolute: `${SITE.name} · ${t.homeTitle}` }, description: t.homeDescription(games.length), alternates: alternates(locale) };
}

/** Accueil : un écran de sélection de personnage, le bouton mène à la liste des univers (/games). */
export default async function Home() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  // Tous les persos vedettes : l'écran de sélection en tire 18 par jour.
  const pool: Face[] = games.flatMap((g) => featuredCharacters(g, locale).map((f) => ({ ...f, accent: g.accent, game: localize(g.title, locale), slug: g.slug })));
  // Aperçu de la collection : le 1er perso vedette de quelques univers.
  const faces = games.flatMap((g) => featuredCharacters(g, locale).slice(0, 1));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: `${SITE.url}/${locale}`,
    description: t.homeDescription(games.length),
    inLanguage: locale,
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-5 pb-12 pt-10 sm:pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-7">
          <p className="label cut-sm w-fit bg-brand px-3 py-1 text-ink">{t.heroTag(games.length)}</p>
          <h1 className="headline text-7xl sm:text-8xl">
            {t.heroLines.map((line, i) => (
              <span key={line} className={`block ${i === t.heroLines.length - 1 ? "text-brand" : ""}`}>
                {line}
              </span>
            ))}
          </h1>
          <p className="max-w-md text-lg text-muted">{t.heroText}</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href={`/${locale}/games`} className="btn btn-brand">
              {t.start} <span aria-hidden>▶</span>
            </Link>
            <Link href={`/${locale}/versus`} className="btn btn-ghost">
              {t.versusHome}
            </Link>
            {/* Libellé au-dessus : sur une ligne, le compte à rebours ne tient pas à côté du bouton et passe seul en dessous. */}
            <Countdown lang={locale} stacked />
          </div>
        </div>
        <SelectScreen pool={pool} lang={locale} />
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
              <h3 className="label text-base">{s.title}</h3>
              <p className="text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="collection" className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-5">
          <h2 id="collection" className="headline text-5xl">
            {t.collectionTeaser}
          </h2>
          <p className="max-w-md text-lg text-muted">{t.collectionText}</p>
          <Link href={`/${locale}/collection`} className="btn btn-ghost">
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
