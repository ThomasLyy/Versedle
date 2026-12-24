import { isGen } from "./gen.ts";
import type { Locale } from "./i18n";

export type Value = string | number | string[];
/** Valeur des données : identique dans toutes les langues, ou traduite { fr, en }. */
export type Localized<T> = T | Record<Locale, T>;

export type Attribute = {
  key: string;
  label: Localized<string>;
  // ordered : nombres ou chaînes triables ("2024-03", "2.10"), avec indice ↑/↓.
  kind: "exact" | "ordered";
  unit?: string;
  // Texte affiché à la place de 0 (prime « Aucune ») : la valeur reste 0 pour garder les flèches.
  zero?: Localized<string>;
  // Valeur juste, mais dans cet autre indice de la réponse → « en partie » (type 1 de la proposition = type 2 de la réponse).
  partialWith?: string;
};

/** Calendrier des réponses (scripts/schedule.mjs) : days[0] tombe le jour `start`. Ids = noms anglais. */
export type Schedule = { start: string; days: string[] };

/** Filtres de l'accueil. Un jeu peut en cocher plusieurs (Pokémon : jeu vidéo et anime). */
export const categories = ["video-game", "anime-manga", "gacha", "comics", "film-series"] as const;
export type Category = (typeof categories)[number];

export type GameDef = {
  slug: string;
  title: Localized<string>;
  categories: Category[];
  /** Couleur d'accent de la page du jeu (texte foncé dessus : rester clair). */
  accent: string;
  /** Noms anglais des persos montrés sur la carte d'accueil. */
  featured: string[];
  description: Localized<string>;
  attributes: Attribute[];
  characters: Record<string, Localized<Value>>[];
  schedule: Schedule;
  /** Un calendrier par palier de générations (gen.ts), si l'univers en propose. */
  genSchedules?: Record<string, Schedule>;
};

/** `id` : nom anglais, stable d'une langue à l'autre et quand la liste change. */
export type Character = { name: string; id: string } & Record<string, Value>;

/** Jeu traduit dans une langue, prêt à être envoyé au client : sans le calendrier (la réponse ne sort que par /api/guess, une fois trouvée ou révélée). */
export type Game = {
  slug: string;
  title: string;
  accent: string;
  description: string;
  attributes: (Omit<Attribute, "label" | "zero"> & { label: string; zero?: string })[];
  characters: Character[];
  start: string;
  /** Le joueur peut se limiter aux premières générations. */
  gens?: boolean;
};

export function localize<T extends Value>(v: Localized<T>, lang: Locale): T {
  return typeof v === "object" && !Array.isArray(v) ? v[lang] : v;
}

export function localizeGame(def: GameDef, lang: Locale): Game {
  return {
    slug: def.slug,
    title: localize(def.title, lang),
    accent: def.accent,
    description: localize(def.description, lang),
    attributes: def.attributes.map((a) => ({ ...a, label: localize(a.label, lang), zero: a.zero && localize(a.zero, lang) })),
    characters: def.characters.map(
      (c) =>
        ({
          ...Object.fromEntries(Object.entries(c).map(([k, v]) => [k, localize(v, lang)])),
          id: localize(c.name, "en"),
        }) as Character,
    ),
    start: def.schedule.start,
    ...(def.genSchedules && { gens: true }),
  };
}

// partial : listes qui se recoupent sans être identiques (ex. genre « Féminin / Masculin » contre « Féminin »).
// higher : la réponse a une valeur plus grande que l'essai.
// unknown : un seul des deux persos a une valeur inconnue, la case n'apprend rien (inconnue des deux côtés = correct).
export type Verdict = "correct" | "partial" | "wrong" | "higher" | "lower" | "unknown";

const UNKNOWN = new Set(["Inconnu", "Inconnue", "Unknown"]);
export const isUnknown = (v: Value) => [v].flat().every((x) => UNKNOWN.has(String(x)));

export function compare(attr: Attribute, guess: Record<string, Value>, answer: Record<string, Value>): Verdict {
  const g = guess[attr.key];
  const a = answer[attr.key];
  if (isUnknown(g) && isUnknown(a)) return "correct";
  if (isUnknown(g) || isUnknown(a)) return "unknown";
  if (Array.isArray(g) || Array.isArray(a)) {
    const gs = [g].flat();
    const as = [a].flat();
    const common = gs.filter((x) => as.includes(x)).length;
    if (common === gs.length && common === as.length) return "correct";
    return common ? "partial" : "wrong";
  }
  if (g === a) return "correct";
  if (attr.partialWith && g === answer[attr.partialWith]) return "partial";
  // Une valeur hors échelle (« Nukenin » face à « 3 · Jônin ») n'a ni plus ni moins : simplement faux.
  if (attr.kind === "ordered" && orderable(a) && orderable(g)) return order(a, g) > 0 ? "higher" : "lower";
  return "wrong";
}

export const orderable = (v: Value) => typeof v === "number" || (typeof v === "string" && /^\d/.test(v));

// numeric: true → "2.10" > "2.9" ; les dates ISO se trient aussi correctement.
const order = (a: string | number, b: string | number) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true });

/** Anniversaire « MM-JJ » (triable) écrit dans la langue : « 9 mars » / « March 9 ». Toute autre valeur est rendue telle quelle. */
export function formatBirthday(value: string, lang: Locale): string {
  if (!/^\d{2}-\d{2}$/.test(value)) return value;
  // 2000 : année bissextile, le 29 février existe.
  const text = new Date(`2000-${value}T00:00:00Z`).toLocaleDateString(lang, { day: "numeric", month: "long", timeZone: "UTC" });
  return lang === "fr" ? text.replace(/^1 /, "1er ") : text; // Intl écrit « 1 octobre »
}

/** Ids (noms anglais) des persos qui ont exactement les mêmes indices qu'un autre : le joueur ne pourrait pas les départager,
 * donc ils ne sont jamais la réponse du jour (scripts/schedule.mjs). Ils restent devinables. */
export function twinIds(attributes: Attribute[], characters: GameDef["characters"]): Set<string> {
  const groups = new Map<string, string[]>();
  for (const c of characters) {
    const clues = JSON.stringify(attributes.map((a) => c[a.key]));
    groups.set(clues, [...(groups.get(clues) ?? []), localize(c.name, "en") as string]);
  }
  return new Set([...groups.values()].filter((ids) => ids.length > 1).flat());
}

/** Persos vedettes d'un jeu (nom et portrait), dans l'ordre de `featured`. */
export function featuredCharacters(def: GameDef, lang: Locale) {
  return def.featured.flatMap((en) => {
    const c = def.characters.find((c) => localize(c.name, "en") === en);
    return c?.image ? [{ name: localize(c.name, lang) as string, image: c.image as string }] : [];
  });
}

/** Secondes avant le prochain minuit à Paris (changement d'énigme). */
export function secondsUntilNextPuzzle(now = new Date()): number {
  const [h, m, s] = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  })
    .format(now)
    .split(":")
    .map(Number);
  return (86400 - (h * 3600 + m * 60 + s)) % 86400; // shortcut: ignore les jours de changement d'heure (23 h / 25 h)
}

/** Date du jour à Paris, "YYYY-MM-DD" : tout le monde change d'énigme à minuit heure française. */
export function todayKey(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(now);
}

/** Fêtes de fin d'année, du 20 décembre au 2 janvier : le bandeau s'affiche et s'efface tout seul, chaque année. */
export const isHolidays = (day: string) => day.slice(5) >= "12-20" || day.slice(5) <= "01-02";

/** Mélange reproductible : même jour, même ordre pour tout le monde (Fisher-Yates sur un générateur mulberry32). */
export function dailyShuffle<T>(list: T[], day: string): T[] {
  let seed = [...day].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** "AAAA-MM-JJ" et date réelle : refuse "2026-13-45" ou "2026-02-30", que la regex seule laisserait passer. */
export const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

/** Jour dont la réponse peut être donnée : depuis le lancement jusqu'à aujourd'hui, avec 5 min d'avance tolérées
 * (une horloge de joueur un peu en avance demande le nouveau jour avant le serveur, juste avant minuit). */
export const isPlayable = (day: string, start: string, now = new Date()) =>
  isDay(day) && day >= start && day <= todayKey(new Date(now.getTime() + 5 * 60_000));

const DAY = 86_400_000;
/** Jours de `from` à `day` ("YYYY-MM-DD"), négatif si `day` est avant. */
export const daysBetween = (from: string, day: string) => Math.round((Date.parse(day) - Date.parse(from)) / DAY);
export const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);

/** Id du perso à deviner ce jour-là ; undefined avant le lancement du calendrier. */
export function answerId(schedule: Schedule, day: string): string | undefined {
  const i = daysBetween(schedule.start, day);
  if (i < 0) return undefined;
  // shortcut: au-delà du calendrier on reboucle dessus ; le build échoue bien avant (schedule.mjs --check).
  return schedule.days[i % schedule.days.length];
}

/** Partie d'un jour : ids essayés dans l'ordre, trouvée ou non, jouée après coup (depuis l'historique) ou non.
 * revealed : id de la réponse, si le joueur l'a fait révéler ; kept : il a choisi de la garder dans sa collection.
 * gen : palier de générations joué ; absent : toutes. */
export type Play = { guesses: string[]; won: boolean; late: boolean; revealed?: string; kept?: boolean; gen?: number };

/** Partie lue d'une source non sûre (localStorage, requête) : champs mal formés ignorés, null si inutilisable. */
export function parsePlay(p: unknown): Play | null {
  if (!p || typeof p !== "object" || !Array.isArray((p as Play).guesses)) return null;
  const { guesses, won, late, revealed, kept, gen } = p as Record<string, unknown> & { guesses: unknown[] };
  return {
    guesses: guesses.filter((g): g is string => typeof g === "string"),
    won: won === true,
    late: late === true,
    ...(typeof revealed === "string" && { revealed }),
    ...(typeof kept === "boolean" && { kept }),
    ...(isGen(gen) && { gen }),
  };
}

/** Essais avant de proposer « Révéler la réponse » sur l'énigme du jour (les passées la proposent d'emblée). */
export const REVEAL_AFTER = 5;

/** Bilan du joueur du jour `start` à `today` ; `load(day)` donne sa partie de ce jour-là. */
export function playerStats(start: string, today: string, load: (day: string) => Play) {
  let played = 0, won = 0, total = 0, streak = 0, best = 0;
  const found: string[] = []; // collection : le dernier essai d'une partie gagnée est la réponse
  for (let day = start; day <= today; day = addDays(day, 1)) {
    const { guesses, won: solved, late, revealed, kept } = load(day);
    if (guesses.length || revealed) played++;
    if (solved) {
      won++;
      total += guesses.length;
      found.push(guesses.at(-1)!);
    } else if (revealed && kept) found.push(revealed);
    // Série : énigmes trouvées le jour même ; celle d'aujourd'hui, pas encore trouvée (ni révélée), ne la casse pas.
    if (solved && !late) best = Math.max(best, ++streak);
    else if (day !== today || revealed) streak = 0;
  }
  return { played, won, streak, best, average: won ? total / won : 0, found };
}

/** Les `limit` premiers noms qui commencent par la saisie, puis ceux qui la contiennent. */
export function suggest(names: string[], query: string, limit = 10): string[] {
  const q = normalize(query);
  if (!q) return [];
  const starts: string[] = [];
  const contains: string[] = [];
  for (const name of names) {
    const n = normalize(name);
    if (n === q) starts.unshift(name); // « Mew » avant « Mewtwo »
    else if (n.startsWith(q)) starts.push(name);
    else if (n.includes(q)) contains.push(name);
  }
  return [...starts, ...contains].slice(0, limit);
}

/** Lettres que NFD ne décompose pas. */
const LETTERS: Record<string, string> = { ø: "o", ł: "l", ß: "ss", ð: "d", œ: "oe", æ: "ae" };

/** Comparaison de noms sans casse, accents ni apostrophe typographique : "noadkoko d'alola" trouve "Noadkoko d’Alola". */
export function normalize(s: string): string {
  // Ponctuation ignorée : « aki » trouve « A.K.I. », « chun li » trouve « Chun-Li ».
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[’‘]/g, "'").toLowerCase().replace(/[øłßðœæ]/g, (c) => LETTERS[c]).replaceAll(".", "").replaceAll("-", " ").trim();
}
