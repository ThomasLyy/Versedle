import { puzzle } from "@/lib/answers";
import { db } from "@/lib/db";
import { todayKey } from "@/lib/game";
import { evaluate, isRankedDay, parseGuessRequest, type GuessRequest, type GuessResponse, type RankState } from "@/lib/guess";
import { rankedUpdate, type Stored } from "@/lib/ranked";
import { userId } from "@/lib/session";

const NO_STORE = { "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });

/** Couleurs des essais d'une énigme : POST { game, day, lang, guesses, reveal? }. La réponse ne quitte le serveur qu'à la fin.
 * Joueur connecté sur l'énigme du jour : le serveur enregistre ses essais un par un, c'est ce compte qui sert au classement. */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 50_000) return json({ error: "too large" }, 413);
  const req = parseGuessRequest(await request.json().catch(() => null));
  if (!req) return json({ error: "bad request" }, 400);
  const p = puzzle(req.game, req.day, req.lang);
  if (!p) return json({ error: "not found" }, 404);
  const today = todayKey();
  const result = evaluate(p.game, p.answer, req, today);
  if (!result) return json({ error: "bad guesses" }, 400);

  const pool = db();
  if (!pool) return json(result); // comptes désactivés : pas de classement
  if (!isRankedDay(req.day, today)) return json({ ...result, ranked: "past" satisfies RankState });
  const user = await userId(request);
  if (!user) return json({ ...result, ranked: "not-signed-in" satisfies RankState });
  return json(await recordRanked(pool, user, req, p, today));
}

type Puzzle = NonNullable<ReturnType<typeof puzzle>>;

async function recordRanked(pool: NonNullable<ReturnType<typeof db>>, user: string, req: GuessRequest, p: Puzzle, today: string): Promise<GuessResponse> {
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
