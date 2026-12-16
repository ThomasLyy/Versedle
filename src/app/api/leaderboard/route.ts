import { getGame } from "@/games";
import { db } from "@/lib/db";
import { todayKey } from "@/lib/game";
import { leaderboard } from "@/lib/leaderboard-db";
import { userId } from "@/lib/session";

/** Classement du jour d'un univers : GET /api/leaderboard?game=pokemon. */
export async function GET(request: Request) {
  const pool = db();
  const game = getGame(new URL(request.url).searchParams.get("game") ?? "");
  if (!pool || !game) return Response.json({ error: "not found" }, { status: 404 });
  const user = await userId(request);
  const body = await leaderboard(pool, game.slug, todayKey(), user);
  // Sans session, la même réponse pour tous : 30 s de cache dans le navigateur, jamais partagé (après connexion,
  // le cookie change mais pas l'adresse : un cache partagé resservirait la version sans « ta place »).
  return Response.json(body, { headers: { "Cache-Control": user ? "no-store" : "private, max-age=30", Vary: "Cookie" } });
}
