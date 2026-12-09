import { getGame } from "@/games";
import { answerId, isDay, secondsUntilNextPuzzle, todayKey } from "@/lib/game";

/**
 * Réponse d'un jour déjà commencé à Paris : GET /api/answer?game=pokemon&day=2026-12-05 → { id }.
 * Le calendrier reste côté serveur : demain n'est pas lisible dans le code de la page.
 */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const game = getGame(params.get("game") ?? "");
  const day = params.get("day") ?? "";
  const today = todayKey();
  // Comparaison de chaînes valable : le format AAAA-MM-JJ est vérifié avant.
  const id = game && isDay(day) && day >= game.schedule.start && day <= today ? answerId(game.schedule, day) : undefined;
  if (!id) return Response.json({ error: "not found" }, { status: 404 });
  // Même réponse pour tout le monde : le CDN la garde aussi (s-maxage). Un jour passé ne change plus ; aujourd'hui, jusqu'à minuit.
  const maxAge = day === today ? secondsUntilNextPuzzle() : 31_536_000;
  return Response.json({ id }, { headers: { "Cache-Control": `public, max-age=${maxAge}, s-maxage=${maxAge}` } });
}
