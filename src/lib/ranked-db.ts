import type { Pool } from "pg";
import { type Game } from "@/lib/game";
import { evaluate, type GuessRequest, type GuessResponse, type RankState } from "@/lib/guess";
import { rankedUpdate, type Stored } from "@/lib/ranked";

export type Puzzle = { game: Game; answer: string };

/** Essai d'un joueur connecté sur l'énigme du jour : le serveur n'accepte qu'un essai de plus à la fois (rankedUpdate),
 * et ce sont ses essais à lui qui sont colorés et comptés. */
export async function recordRanked(pool: Pool, user: string, req: GuessRequest, p: Puzzle, today: string): Promise<GuessResponse> {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const { rows } = await client.query<{ guesses: string[]; eligible: boolean; won: boolean; revealed: boolean }>(
      "select guesses, eligible, won_at is not null as won, revealed from ranked where user_id = $1 and slug = $2 and day = $3 for update",
      [user, req.game, req.day],
    );
    const stored: Stored = rows[0] ?? null;
    const next = rankedUpdate(stored, req.guesses, false);
    // Les couleurs renvoyées sont celles de la liste du serveur, pas de celle envoyée.
    const result = evaluate(p.game, p.answer, { ...req, guesses: next.guesses }, today)!;
    const revealed = next.revealed || (!!req.reveal && !!result.answer && !result.won);
    if (stored || next.guesses.length || revealed) {
      await client.query(
        `insert into ranked (user_id, slug, day, guesses, eligible, won_at, revealed)
         values ($1, $2, $3, $4, $5, case when $6 then now() end, $7)
         on conflict (user_id, slug, day) do update
           set guesses = excluded.guesses, revealed = excluded.revealed,
               won_at = coalesce(ranked.won_at, excluded.won_at)`,
        [user, req.game, req.day, next.guesses, next.eligible, result.won, revealed],
      );
    }
    await client.query("commit");
    const ranked: RankState = !next.eligible ? "started-signed-out" : revealed ? "revealed" : "ranked";
    const differs = next.guesses.length !== req.guesses.length || next.guesses.some((g, i) => g !== req.guesses[i]);
    return { ...result, ranked, ...(differs && { guesses: next.guesses }) };
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
