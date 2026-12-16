"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bar } from "@/components/collection";
import { loadPlay, localVersus, usePlays, useToday } from "@/components/daily";
import { achievements, newlyUnlocked, parseSeen, type Achievement, type AchievementId } from "@/lib/achievements";
import { track } from "@/lib/analytics";
import { todayKey } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

/** Ce que les succès savent d'un univers ; vient de la page serveur (jamais @/games ici : il embarquerait toutes les fiches). */
export type UniverseMeta = { slug: string; start: string; total: number };

const SEEN = "achievements:seen";

function compute(universes: UniverseMeta[], today: string): Achievement[] {
  return achievements(
    universes.map((u) => ({ ...u, load: (day: string) => loadPlay(u.slug, day) })),
    today,
    localVersus(),
  );
}

function readSeen(): Set<AchievementId> | null {
  try {
    return parseSeen(localStorage.getItem(SEEN));
  } catch {
    return null; // stockage refusé : on n'annonce rien
  }
}

function writeSeen(ids: Iterable<AchievementId>) {
  try {
    localStorage.setItem(SEEN, JSON.stringify([...new Set(ids)]));
  } catch {}
}

/** Premier passage : les succès déjà acquis sont marqués vus sans annonce (pas d'avalanche pour un ancien joueur). */
export function useSeenInit(universes: UniverseMeta[]) {
  const today = useToday();
  useEffect(() => {
    if (today && readSeen() === null) writeSeen(compute(universes, today).filter((a) => a.unlocked).map((a) => a.id));
  }, [universes, today]);
}

/** Tous les succès : débloqués en couleur, les autres grisés avec leur condition et leur avancement. */
export function AchievementList({ universes, lang }: { universes: UniverseMeta[]; lang: Locale }) {
  const t = dictionaries[lang];
  const today = useToday();
  usePlays();
  useSeenInit(universes);
  if (!today) return <div aria-hidden className="h-96 bg-surface" />;
  const list = compute(universes, today);
  const done = list.filter((a) => a.unlocked).length;

  return (
    <div className="flex flex-col gap-5">
      <p className="headline text-5xl tabular-nums">{t.achievementsCount(done, list.length)}</p>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => (
          <li
            key={a.id}
            className={`flex flex-col gap-2 border-l-4 p-4 ${a.unlocked ? "border-brand bg-surface" : "border-line bg-surface/60 text-muted"}`}
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className={`headline text-2xl ${a.unlocked ? "text-text" : ""}`}>
                {a.unlocked && <span aria-hidden>✓ </span>}
                {t.achievements[a.id].title}
              </span>
              {!a.unlocked && (
                <span className="shrink-0 text-sm font-bold tabular-nums">
                  {a.id.startsWith("collection-") ? `${a.progress} % / ${a.goal} %` : `${a.progress} / ${a.goal}`}
                </span>
              )}
            </span>
            <span className="text-sm">{t.achievements[a.id].text}</span>
            {!a.unlocked && <Bar value={a.progress} total={a.goal} />}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Succès débloqués par la partie qui vient de se finir ; affichés une fois, puis marqués vus. */
export function NewAchievements({ universes, lang }: { universes: UniverseMeta[]; lang: Locale }) {
  const t = dictionaries[lang];
  // Calculé une fois, au premier rendu : une fois marqués vus, ils ne doivent pas disparaître de l'écran.
  // Rendu seulement dans le plateau, qui n'existe que dans le navigateur : localStorage est lisible ici.
  const [{ seen, fresh }] = useState(() => {
    const seen = readSeen();
    return { seen, fresh: newlyUnlocked(compute(universes, todayKey()), seen) };
  });
  useEffect(() => {
    if (!seen || !fresh.length) return;
    writeSeen([...seen, ...fresh]);
    fresh.forEach((achievement) => track("achievement_unlock", { achievement }));
  }, [seen, fresh]);
  if (!fresh.length) return null;

  return (
    <div role="status" className="flex w-full max-w-sm flex-col gap-2 border-l-4 border-brand bg-surface-2 px-4 py-3 text-left">
      <p className="label text-brand">{t.achievementUnlocked}</p>
      <ul className="flex flex-col gap-1">
        {fresh.map((id) => (
          <li key={id}>
            <span className="headline text-xl">{t.achievements[id].title}</span>{" "}
            <span className="text-sm text-muted">{t.achievements[id].text}</span>
          </li>
        ))}
      </ul>
      <Link href={`/${lang}/achievements`} className="label flex min-h-11 items-center text-accent hover:text-text">
        {t.achievementsAll} ▶
      </Link>
    </div>
  );
}
