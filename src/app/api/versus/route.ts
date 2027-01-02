import { games } from "@/games";
import { db } from "@/lib/db";
import { userId } from "@/lib/session";
import { parseCreate } from "@/lib/versus";
import { createRoom, pruneRooms } from "@/lib/versus-db";
import { json } from "@/lib/http";
import { readJson, tokenCookie } from "@/lib/versus-http";

const SLUGS = new Set(games.map((g) => g.slug));

/** Crée un salon : POST { slugs, race?, bestOf, drawOnTie, pseudo, gen? } → { code }, et le cookie du siège 0.
 * shortcut: pas de limite de créations par IP ; ajouter un compteur si des salons vides s'accumulent. */
export async function POST(request: Request) {
  const pool = db();
  if (!pool) return json({ error: "not found" }, 404);
  const settings = parseCreate(await readJson(request), SLUGS);
  if (!settings) return json({ error: "bad request" }, 400);
  await pruneRooms(pool);
  const { code, token } = await createRoom(pool, settings.slugs, settings.race, settings.bestOf, settings.drawOnTie, settings.pseudo, await userId(request), settings.gen ?? null);
  return json({ code }, 200, tokenCookie(code, token));
}
