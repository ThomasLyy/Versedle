"use client";

import { useSyncExternalStore } from "react";
import { isHolidays, parsePlay, playerStats, secondsUntilNextPuzzle, todayKey, type Play } from "@/lib/game";
import { parseGenPick, preferredGen } from "@/lib/gen";
import { dictionaries, type Locale } from "@/lib/i18n";
import type { VersusResult } from "@/lib/achievements";
import { mergePlay, type Entry } from "@/lib/sync";

const everySecond = (tick: () => void) => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
};
const pad = (n: number) => String(n).padStart(2, "0");

/** Date du jour à Paris, revérifiée chaque seconde (change d'énigme pile à minuit sans recharger) ; null côté serveur. */
export function useToday() {
  return useSyncExternalStore(everySecond, () => todayKey(), () => null);
}

/** Bandeau des fêtes, tout en haut du site. */
export function HolidayBanner({ lang }: { lang: Locale }) {
  const today = useToday();
  if (!today || !isHolidays(today)) return null;
  return <p className="label bg-brand px-5 py-1.5 text-center text-ink">{dictionaries[lang].holidays}</p>;
}

/** Partie d'un jour, rangée par id (nom anglais) : elle survit au changement de langue et aux mises à jour des données. */
const playKey = (slug: string, day: string) => `play:${slug}:${day}`;
const EMPTY: Play = { guesses: [], won: false, late: false };

export function loadPlay(slug: string, day: string): Play {
  try {
    return parsePlay(JSON.parse(localStorage.getItem(playKey(slug, day)) ?? "null")) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

// Next garde les pages visitées montées mais cachées (cacheComponents) : sans ce signal, l'historique ou la collection
// réaffichés après une partie gagnée ailleurs montreraient encore l'état d'avant.
let playsVersion = 0;
const playsListeners = new Set<() => void>();
const onPlays = (listener: () => void) => {
  playsListeners.add(listener);
  return () => void playsListeners.delete(listener);
};
/** À appeler dans tout composant qui lit les parties : il se redessine quand l'une d'elles change. */
export const usePlays = () => useSyncExternalStore(onPlays, () => playsVersion, () => 0);

const bump = () => {
  playsVersion++;
  playsListeners.forEach((listener) => listener());
};

const savedListeners = new Set<(e: Entry) => void>();
/** Prévenu à chaque partie enregistrée (synchronisation avec le compte). */
export function onPlaySaved(cb: (e: Entry) => void) {
  savedListeners.add(cb);
  return () => void savedListeners.delete(cb);
}

export function savePlay(slug: string, day: string, play: Play) {
  localStorage.setItem(playKey(slug, day), JSON.stringify(play));
  bump();
  savedListeners.forEach((cb) => cb({ slug, day, play }));
}

const genKey = (slug: string) => `gen:${slug}`;

/** Retient le palier choisi, daté ; « toutes » (sans gen) est un choix comme un autre. */
export function saveGen(slug: string, gen?: number) {
  localStorage.setItem(genKey(slug), JSON.stringify({ day: todayKey(), gen }));
  bump();
}

/** Palier d'une énigme : celui de la partie si elle est commencée (absent : toutes, même si un palier est préféré depuis), sinon le préféré. */
export function loadGen(slug: string, day: string): { gen?: number; started: boolean } {
  const play = loadPlay(slug, day);
  if (play.guesses.length || play.revealed) return { gen: play.gen, started: true };
  let pick = null;
  try {
    pick = parseGenPick(localStorage.getItem(genKey(slug)));
  } catch {}
  // Dernière énigme jouée le jour même : une partie de l'historique porte un jour ancien, pas celui où elle a été jouée.
  const last = allLocalPlays()
    .filter((e) => e.slug === slug && !e.play.late && e.play.guesses.length)
    .reduce<Entry | null>((a, b) => (a && a.day > b.day ? a : b), null);
  return { gen: preferredGen(pick, last && { day: last.day, gen: last.play.gen }), started: false };
}

const PLAY_KEY = /^play:([a-z0-9-]+):(\d{4}-\d{2}-\d{2})$/;

/** Toutes les parties du navigateur. */
export function allLocalPlays(): Entry[] {
  const out: Entry[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const m = PLAY_KEY.exec(localStorage.key(i) ?? "");
    if (m) out.push({ slug: m[1], day: m[2], play: loadPlay(m[1], m[2]) });
  }
  return out;
}

/** Range dans le navigateur les parties du compte. Fusionnées avec la partie locale : un essai joué pendant la requête n'est pas écrasé. */
export function replaceLocalPlays(entries: Entry[]) {
  for (const { slug, day, play } of entries) {
    localStorage.setItem(playKey(slug, day), JSON.stringify(mergePlay(loadPlay(slug, day), play)));
  }
  bump();
}

const VERSUS_KEY = "versus:results";

/** Versus finis de ce navigateur (pour les succès). */
export function localVersus(): VersusResult[] {
  try {
    const list = JSON.parse(localStorage.getItem(VERSUS_KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((v): v is VersusResult => typeof v?.code === "string" && typeof v?.won === "boolean") : [];
  } catch {
    return [];
  }
}

const versusListeners = new Set<(list: VersusResult[]) => void>();
/** Prévenu à chaque versus fini (synchronisation avec le compte). */
export function onVersusSaved(cb: (list: VersusResult[]) => void) {
  versusListeners.add(cb);
  return () => void versusListeners.delete(cb);
}

/** Garde un versus fini, une fois par salon. */
export function saveVersusResult(result: VersusResult) {
  const list = localVersus();
  if (list.some((v) => v.code === result.code)) return;
  try {
    localStorage.setItem(VERSUS_KEY, JSON.stringify([...list, result]));
  } catch {
    return;
  }
  bump();
  versusListeners.forEach((cb) => cb([result]));
}

/** Range les versus du compte avec ceux du navigateur. */
export function replaceLocalVersus(list: VersusResult[]) {
  const mine = new Map(localVersus().map((v) => [v.code, v]));
  for (const v of list) if (!mine.has(v.code)) mine.set(v.code, v);
  try {
    localStorage.setItem(VERSUS_KEY, JSON.stringify([...mine.values()]));
  } catch {}
  bump();
}

/** Déconnexion : rien ne reste sur un appareil partagé (le compte garde tout). */
export function clearLocalPlays() {
  for (const key of Object.keys(localStorage)) {
    if (PLAY_KEY.test(key) || key.startsWith("gen:") || key === "achievements:seen" || key === VERSUS_KEY) localStorage.removeItem(key);
  }
  bump();
}

const loadStats = (slug: string, start: string, today: string) =>
  playerStats(start, today, (day) => loadPlay(slug, day));

/** Ids des persos trouvés dans cet univers (sa collection). */
export const loadCollection = (slug: string, start: string, today: string) => new Set(loadStats(slug, start, today).found);

/** « 04:12:09 » avant minuit à Paris ; rien côté serveur. */
export function Countdown({ lang, stacked = false }: { lang: Locale; stacked?: boolean }) {
  const left = useSyncExternalStore(everySecond, () => secondsUntilNextPuzzle(), () => null);
  return (
    <p className={`label flex text-muted ${stacked ? "flex-col gap-0.5" : "items-baseline gap-2"}`}>
      {dictionaries[lang].nextIn}
      <time className="headline text-2xl text-text tabular-nums" suppressHydrationWarning>
        {left === null
          ? "--:--:--"
          : `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`}
      </time>
    </p>
  );
}

/** Où en est le joueur aujourd'hui sur ce jeu. */
export function TodayStatus({ slug, lang }: { slug: string; lang: Locale }) {
  const t = dictionaries[lang];
  const today = useToday();
  usePlays();
  const { guesses, won } = today ? loadPlay(slug, today) : EMPTY;
  // Rien tant que la partie n'est pas commencée : « à jouer » sur chaque carte, c'est du bruit.
  if (!guesses.length) return null;
  return <span className="label text-xs text-text">{won ? `✓ ${t.solved(guesses.length)}` : t.started(guesses.length)}</span>;
}

/** Parties, victoires, série en cours, meilleure série, essais moyens. */
export function Stats({ slug, start, today, lang }: { slug: string; start: string; today: string; lang: Locale }) {
  const t = dictionaries[lang];
  usePlays();
  const s = loadStats(slug, start, today);
  const items = [
    [s.played, t.stats.played],
    [s.won, t.stats.won],
    [s.streak, t.stats.streak],
    [s.best, t.stats.best],
    [s.average.toLocaleString(lang, { maximumFractionDigits: 1 }), t.stats.average],
  ] as const;
  return (
    <dl className="grid grid-cols-5 gap-2 text-center">
      {items.map(([value, label]) => (
        <div key={label} className="flex flex-col-reverse gap-0.5">
          <dt className="text-[11px] leading-tight text-muted">{label}</dt>
          <dd className="headline text-4xl tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
