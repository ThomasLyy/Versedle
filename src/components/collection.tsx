"use client";

import Link from "next/link";
import { loadCollection, usePlays, useToday } from "@/components/daily";
import type { Value } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

type Universe = { slug: string; title: string; accent: string; start: string; total: number; image?: string };
type Person = { id: string; name: string; image?: Value };

const Placeholder = ({ className }: { className: string }) => <div aria-hidden className={`bg-surface ${className}`} />;

export function Bar({ value, total }: { value: number; total: number }) {
  return (
    <div aria-hidden className="h-1.5 bg-surface-2">
      <div className="h-full bg-accent" style={{ width: `${(100 * value) / total}%` }} />
    </div>
  );
}

/** Tous les univers, avec la progression de leur collection. */
export function CollectionIndex({ universes, lang }: { universes: Universe[]; lang: Locale }) {
  const today = useToday();
  usePlays();
  if (!today) return <Placeholder className="h-96" />;

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {universes.map((u) => {
        const n = loadCollection(u.slug, u.start, today).size;
        return (
          <li key={u.slug} style={{ "--accent": u.accent } as React.CSSProperties}>
            <Link
              href={`/${lang}/${u.slug}/collection`}
              className="flex min-h-20 items-center gap-4 border-l-4 border-accent bg-surface p-3 pr-5 transition hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- portrait local de 160 px */}
              {u.image && <img src={u.image} alt="" width={56} height={56} className="size-14 shrink-0 bg-surface-2 object-cover" />}
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex items-baseline justify-between gap-3">
                  {/* pr : l'italique déborde à droite, truncate (overflow: hidden) couperait la dernière lettre. */}
                  <span className="headline truncate pr-[0.15em] text-2xl">{u.title}</span>
                  <span className="shrink-0 text-sm font-bold tabular-nums">
                    {n} <span className="text-muted">/ {u.total}</span>
                  </span>
                </span>
                <Bar value={n} total={u.total} />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Collection d'un univers : portrait des persos trouvés, « ? » pour les autres (sans nom, pour garder la surprise). */
export function CollectionGrid({ slug, start, people, lang }: { slug: string; start: string; people: Person[]; lang: Locale }) {
  const t = dictionaries[lang];
  const today = useToday();
  usePlays();
  if (!today) return <Placeholder className="h-96" />;
  const found = loadCollection(slug, start, today);
  const n = people.filter((p) => found.has(p.id)).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="headline text-5xl tabular-nums">
          {n} <span className="text-muted">/ {people.length}</span> <span className="text-2xl text-muted">{t.found}</span>
        </p>
        <Bar value={n} total={people.length} />
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-1.5">
        {people.map((p) =>
          found.has(p.id) ? (
            <li key={p.id} className="flex flex-col bg-surface" title={p.name}>
              {typeof p.image === "string" ? (
                // eslint-disable-next-line @next/next/no-img-element -- portraits locaux de 160 px
                <img src={p.image} alt="" width={160} height={160} loading="lazy" className="aspect-square w-full object-cover" />
              ) : (
                <span aria-hidden className="headline grid aspect-square place-items-center text-3xl text-muted">{p.name[0]}</span>
              )}
              <span className="truncate border-t-2 border-accent px-1 py-0.5 text-[0.7rem] font-semibold">{p.name}</span>
            </li>
          ) : (
            // Le compteur dit déjà combien il en manque : les cases vides ne sont pas lues une par une.
            <li key={p.id} aria-hidden className="headline grid aspect-square place-items-center bg-surface/60 text-2xl text-muted/40">
              ?
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
