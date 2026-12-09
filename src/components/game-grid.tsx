"use client";

import { useState } from "react";
import { categories, normalize, type Category } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

type Item = { slug: string; title: string; categories: Category[]; card: React.ReactNode };

/** Grille des univers, filtrée par catégorie et par recherche. Les cartes sont rendues côté serveur. */
export function GameGrid({ items, lang }: { items: Item[]; lang: Locale }) {
  const t = dictionaries[lang];
  const [current, setCurrent] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");
  const q = normalize(query);
  const matches = items.filter((i) => !q || normalize(i.title).includes(q) || i.slug.includes(q));
  const shown = matches.filter((i) => current === "all" || i.categories.includes(current));
  // Les compteurs suivent la recherche : « Gacha 2 » quand on tape « honkai ».
  const filters = [
    { id: "all" as const, count: matches.length },
    ...categories.map((id) => ({ id, count: matches.filter((i) => i.categories.includes(id)).length })),
  ].filter((f) => f.id === "all" || items.some((i) => i.categories.includes(f.id)));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label={t.filter} className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={current === f.id}
              onClick={() => setCurrent(f.id)}
              className="flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium text-muted transition hover:border-text/40 hover:text-text aria-pressed:border-text aria-pressed:bg-text aria-pressed:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
            >
              {t.categories[f.id]}
              <span className="tabular-nums opacity-60">{f.count}</span>
            </button>
          ))}
        </div>
        <label className="relative sm:w-64">
          <span className="sr-only">{t.search}</span>
          <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 4 4" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="min-h-10 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm placeholder:text-muted focus:border-text/40 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
          />
        </label>
      </div>
      {shown.length === 0 ? (
        <p role="status" className="rounded-2xl border border-dashed border-line px-6 py-12 text-center text-muted">
          {t.noResults}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {shown.map(({ slug, card }, i) => (
            // Nombre impair de jeux : le dernier prend toute la largeur au lieu de rester seul sur sa ligne.
            <li
              key={slug}
              className={`enter ${i === shown.length - 1 && shown.length % 2 ? "sm:col-span-2" : ""}`}
              style={{ "--i": Math.min(i, 8) + 1 } as React.CSSProperties}
            >
              {card}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
