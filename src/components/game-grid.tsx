"use client";

import { useState } from "react";
import { categories, type Category } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

type Item = { slug: string; categories: Category[]; card: React.ReactNode };

/** Grille des jeux de l'accueil, filtrée par catégorie. Les cartes sont rendues côté serveur. */
export function GameGrid({ items, lang }: { items: Item[]; lang: Locale }) {
  const t = dictionaries[lang];
  const [current, setCurrent] = useState<Category | "all">("all");
  const shown = items.filter((i) => current === "all" || i.categories.includes(current));
  const filters = [
    { id: "all" as const, count: items.length },
    ...categories.map((id) => ({ id, count: items.filter((i) => i.categories.includes(id)).length })),
  ].filter((f) => f.count > 0);

  return (
    <div className="flex flex-col gap-5">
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
      <ul className="grid gap-4 sm:grid-cols-2">
        {shown.map(({ slug, card }, i) => (
          // Nombre impair de jeux : le dernier prend toute la largeur au lieu de rester seul sur sa ligne.
          <li
            key={slug}
            className={`enter ${i === shown.length - 1 && shown.length % 2 ? "sm:col-span-2" : ""}`}
            style={{ "--i": Math.min(i, 8) + 3 } as React.CSSProperties}
          >
            {card}
          </li>
        ))}
      </ul>
    </div>
  );
}
