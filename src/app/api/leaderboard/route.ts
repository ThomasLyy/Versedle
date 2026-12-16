import { getGame } from "@/games";
import { db } from "@/lib/db";
import { todayKey } from "@/lib/game";
import type { Leaderboard, LeaderboardEntry } from "@/lib/leaderboard";
import { userId } from "@/lib/session";


const TOP = 50;

/** Classement du jour d'un univers : GET /api/leaderboard?game=pokemon. Moins d'essais d'abord, puis le plus rapide. */
export async function GET(request: Request) {
  const pool = db();
  const game = getGame(new URL(request.url).searchParams.get("game") ?? "");
  if (!pool || !game) return Response.json({ error: "not found" }, { status: 404 });
  const day = todayKey();
  const user = await userId(request);
  // Seuls les joueurs qui ont choisi un pseudo apparaissent ; rank() partage la place en cas d'égalité stricte.
  const { rows } = await pool.query<LeaderboardEntry & { user_id: string; total: number }>(
    `with board as (
       select r.user_id, coalesce(u."displayUsername", u.username) as pseudo,
              cardinality(r.guesses) as attempts,
              greatest(0, floor(extract(epoch from (r.won_at - r.started_at))))::int as seconds
       from ranked r join "user" u on u.id = r.user_id
       where r.slug = $1 and r.day = $2 and r.eligible and r.won_at is not null and not r.revealed and u.username is not null
     ), ranked_board as (
       select *, rank() over (order by attempts, seconds)::int as rank, count(*) over ()::int as total from board
     )
     select user_id, pseudo, attempts, seconds, rank, total from ranked_board
     where rank <= $3 or user_id = $4
     order by rank, pseudo`,
    [game.slug, day, TOP, user ?? ""],
  );
  const mine = rows.find((r) => r.user_id === user);
  const body: Leaderboard = {
    day,
    total: rows[0]?.total ?? 0,
    top: rows.filter((r) => r.rank <= TOP).slice(0, TOP).map(({ rank, pseudo, attempts, seconds }) => ({ rank, pseudo, attempts, seconds })),
    ...(mine && { me: { rank: mine.rank, attempts: mine.attempts, seconds: mine.seconds } }),
  };
  // Sans session, la même réponse pour tous : un peu de cache soulage la base. Avec, elle contient « ta place ».
  return Response.json(body, { headers: { "Cache-Control": user ? "no-store" : "public, max-age=30" } });
}
