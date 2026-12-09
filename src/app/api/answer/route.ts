import { getGame } from "@/games";
import { answerId, isPlayable, secondsUntilNextPuzzle, todayKey } from "@/lib/game";

/**
 * Réponse d'un jour déjà commencé à Paris : GET /api/answer?game=pokemon&day=2026-12-05 → { id }.
 * Le calendrier reste côté serveur : demain n'est pas lisible dans le code de la page.
 */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const game = getGame(params.get("game") ?? "");
  const day = params.get("day") ?? "";
  const id = game && isPlayable(day, game.schedule.start) ? answerId(game.schedule, day) : undefined;
  if (!id) return Response.json({ error: "not found" }, { status: 404 });
  // Le navigateur la garde : un jour passé (ou demain, demandé juste avant minuit) ne change plus ; aujourd'hui, jusqu'à minuit.
  const maxAge = day === todayKey() ? secondsUntilNextPuzzle() : 31_536_000;
  return Response.json({ id }, { headers: { "Cache-Control": `public, max-age=${maxAge}, s-maxage=${maxAge}` } });
}
