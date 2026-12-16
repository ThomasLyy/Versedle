export type LeaderboardEntry = { rank: number; pseudo: string; attempts: number; seconds: number };
/** Réponse de GET /api/leaderboard : top du jour, nombre de classés et, connecté, ta place. */
export type Leaderboard = { day: string; total: number; top: LeaderboardEntry[]; me?: Omit<LeaderboardEntry, "pseudo"> };

/** « Top 4 % » : part des classés devant ou à égalité, arrondie au-dessus (jamais « top 0 % »). */
export const topPercent = (rank: number, total: number) => Math.max(1, Math.ceil((100 * rank) / Math.max(total, 1)));

/** 75 → « 1:15 ». */
export const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
