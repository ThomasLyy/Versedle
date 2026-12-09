"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useToday } from "@/components/daily";
import { dailyShuffle } from "@/lib/game";
import type { Locale } from "@/lib/i18n";

export type Face = { name: string; image: string; accent: string; game: string; slug: string };

const GRID = 18; // 3 lignes de 6
const START = 7; // case choisie avant tout survol

/** Écran de sélection de l'accueil : 18 persos tirés chaque jour, survol = sélection, clic = son univers. */
export function SelectScreen({ pool, lang }: { pool: Face[]; lang: Locale }) {
  const today = useToday();
  const faces = useMemo(() => (today ? dailyShuffle(pool, today).slice(0, GRID) : []), [pool, today]);
  const [picked, setPicked] = useState(START);
  const current = faces[picked];

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid grid-cols-6 gap-1.5">
        {/* Avant le chargement (date inconnue côté serveur) : cases vides, même taille. */}
        {(faces.length ? faces : Array.from({ length: GRID }, () => null)).map((f, i) => (
          <li key={f?.image ?? i} className="relative aspect-square">
            {f ? (
              <Link
                href={`/${lang}/${f.slug}`}
                aria-label={`${f.name} · ${f.game}`}
                onMouseEnter={() => setPicked(i)}
                onFocus={() => setPicked(i)}
                className={`cut-sm block size-full bg-surface transition duration-150 focus-visible:outline-none ${
                  i === picked ? "z-10 scale-110 bg-brand p-1" : "opacity-70 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- portraits locaux de 160 px, déjà optimisés */}
                <img src={f.image} alt="" width={160} height={160} className="cut-sm size-full object-cover" style={{ borderBottom: `4px solid ${f.accent}` }} />
                {i === picked && <span className="absolute left-1 top-1 bg-brand px-1.5 text-xs font-black text-ink">P1</span>}
              </Link>
            ) : (
              <span aria-hidden className="cut-sm block size-full bg-surface" />
            )}
          </li>
        ))}
      </ul>
      <p aria-hidden className="label min-h-5 text-right">
        {current && (
          <>
            <span className="text-brand">{current.name}</span> <span className="text-muted">· {current.game}</span>
          </>
        )}
      </p>
    </div>
  );
}
