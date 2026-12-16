import { localGame } from "@/lib/answers";
import { hasLocale } from "@/lib/i18n";

/** Fiches d'un univers dans une langue (sans calendrier ni réponse), pour le versus : GET ?game=pokemon&lang=fr. */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const lang = params.get("lang") ?? "";
  const game = hasLocale(lang) ? localGame(params.get("game") ?? "", lang) : undefined;
  if (!game) return Response.json({ error: "not found" }, { status: 404 });
  // Les fiches ne changent qu'au déploiement : une heure de cache.
  return Response.json(game, { headers: { "Cache-Control": "public, max-age=3600" } });
}
