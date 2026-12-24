import { puzzle } from "@/lib/answers";
import { db } from "@/lib/db";
import { json, parseJson, readBody } from "@/lib/http";
import { todayKey } from "@/lib/game";
import { evaluate, isRankedDay, parseGuessRequest, type RankState } from "@/lib/guess";
import { recordRanked } from "@/lib/ranked-db";
import { userId } from "@/lib/session";

/** Couleurs des essais d'une énigme : POST { game, day, lang, guesses, reveal?, gen? }. La réponse ne quitte le serveur qu'à la fin.
 * Joueur connecté sur l'énigme du jour : le serveur enregistre ses essais un par un, c'est ce compte qui sert au classement. */
export async function POST(request: Request) {
  const text = await readBody(request, 50_000);
  if (text === null) return json({ error: "too large" }, 413);
  const req = parseGuessRequest(parseJson(text));
  if (!req) return json({ error: "bad request" }, 400);
  const p = puzzle(req.game, req.day, req.lang, req.gen);
  if (!p) return json({ error: "not found" }, 404);
  const today = todayKey();
  const result = evaluate(p.game, p.answer, req, today);
  if (!result) return json({ error: "bad guesses" }, 400);

  const pool = db();
  if (!pool) return json(result); // comptes désactivés : pas de classement
  if (!isRankedDay(req.day, today)) return json({ ...result, ranked: "past" satisfies RankState });
  if (req.gen) return json({ ...result, ranked: "limited" satisfies RankState }); // moins de persos, plus facile : jamais classé
  // Base en panne ou endormie trop longtemps : on joue quand même, seulement sans classement.
  try {
    const user = await userId(request);
    if (!user) return json({ ...result, ranked: "not-signed-in" satisfies RankState });
    return json(await recordRanked(pool, user, req, p, today));
  } catch (e) {
    console.error("classement indisponible", e);
    return json(result);
  }
}
