import { addDays, playerStats, type Play } from "./game.ts";

/** Un univers vu par les succès : ses parties (`load(day)`) et sa taille de collection. */
export type UniverseLog = { slug: string; start: string; total: number; load: (day: string) => Play };

export const ACHIEVEMENT_IDS = [
  "win-1", "win-10", "win-100", "win-500",
  "one-shot", "two-or-less-10",
  "streak-7", "streak-30", "streak-100",
  "universes-5", "universes-15", "universes-all",
  "same-day-5",
  "collection-25", "collection-50", "collection-100",
  "archive-win",
  "versus-1", "versus-win-1", "versus-win-10",
] as const;
export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];
export type Achievement = { id: AchievementId; progress: number; goal: number; unlocked: boolean };

const KNOWN = new Set<string>(ACHIEVEMENT_IDS);

/** Succès déjà annoncés, tels que gardés en local ; null : jamais enregistrés (ou illisibles). */
export function parseSeen(raw: string | null): Set<AchievementId> | null {
  try {
    const list = JSON.parse(raw ?? "null");
    return Array.isArray(list) ? new Set(list.filter((id): id is AchievementId => KNOWN.has(id))) : null;
  } catch {
    return null;
  }
}

/** Débloqués pas encore annoncés. Sans liste de vus (premier passage, stockage refusé) : rien, pour ne pas tout annoncer d'un coup. */
export const newlyUnlocked = (list: Achievement[], seen: Set<AchievementId> | null): AchievementId[] =>
  seen ? list.filter((a) => a.unlocked && !seen.has(a.id)).map((a) => a.id) : [];

/** Une partie de versus finie, gardée pour les succès. */
export type VersusResult = { code: string; won: boolean };

/** Avancement de chaque succès, recalculé à partir des parties (et des versus finis) : rien d'autre à stocker. */
export function achievements(universes: UniverseLog[], today: string, versus: VersusResult[] = []): Achievement[] {
  const matches = new Map(versus.map((v) => [v.code, v.won]));
  const versusWins = [...matches.values()].filter(Boolean).length;
  let wins = 0, oneShot = 0, twoOrLess = 0, lateWins = 0, played = 0, streak = 0, collection = 0;
  const sameDay = new Map<string, number>();
  for (const u of universes) {
    const stats = playerStats(u.start, today, u.load);
    streak = Math.max(streak, stats.best);
    if (stats.played) played++;
    if (u.total) collection = Math.max(collection, Math.floor((100 * new Set(stats.found).size) / u.total));
    for (let day = u.start; day <= today; day = addDays(day, 1)) {
      const { won, guesses, late } = u.load(day);
      if (!won) continue;
      wins++;
      if (guesses.length === 1) oneShot++;
      if (guesses.length <= 2) twoOrLess++;
      if (late) lateWins++;
      else sameDay.set(day, (sameDay.get(day) ?? 0) + 1);
    }
  }
  const progress: Record<AchievementId, [number, number]> = {
    "win-1": [wins, 1], "win-10": [wins, 10], "win-100": [wins, 100], "win-500": [wins, 500],
    "one-shot": [oneShot, 1], "two-or-less-10": [twoOrLess, 10],
    "streak-7": [streak, 7], "streak-30": [streak, 30], "streak-100": [streak, 100],
    "universes-5": [played, 5], "universes-15": [played, 15], "universes-all": [played, Math.max(universes.length, 1)],
    "same-day-5": [Math.max(0, ...sameDay.values()), 5],
    "collection-25": [collection, 25], "collection-50": [collection, 50], "collection-100": [collection, 100],
    "archive-win": [lateWins, 1],
    "versus-1": [matches.size, 1], "versus-win-1": [versusWins, 1], "versus-win-10": [versusWins, 10],
  };
  return ACHIEVEMENT_IDS.map((id) => {
    const [value, goal] = progress[id];
    return { id, progress: Math.min(value, goal), goal, unlocked: value >= goal };
  });
}
