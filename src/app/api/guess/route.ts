import { puzzle } from "@/lib/answers";
import { todayKey } from "@/lib/game";
import { evaluate, parseGuessRequest } from "@/lib/guess";

const NO_STORE = { "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });

/** Couleurs des essais d'une énigme : POST { game, day, lang, guesses, reveal? }. La réponse ne quitte le serveur qu'à la fin. */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 50_000) return json({ error: "too large" }, 413);
  const req = parseGuessRequest(await request.json().catch(() => null));
  if (!req) return json({ error: "bad request" }, 400);
  const p = puzzle(req.game, req.day, req.lang);
  if (!p) return json({ error: "not found" }, 404);
  const result = evaluate(p.game, p.answer, req, todayKey());
  return result ? json(result) : json({ error: "bad guesses" }, 400);
}
