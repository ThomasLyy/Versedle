import { games } from "@/games";
import { db } from "@/lib/db";
import { todayKey } from "@/lib/game";
import { json, parseJson, readBody } from "@/lib/http";
import { MAX_BODY_BYTES, parseEntries, parseVersus } from "@/lib/plays-api";
import { loadAccount, saveToAccount } from "@/lib/plays-db";
import { userId } from "@/lib/session";

const SLUGS = new Set(games.map((g) => g.slug));

/** Toutes les parties du compte. */
export async function GET(request: Request) {
  const pool = db();
  const user = await userId(request);
  if (!pool || !user) return json({ error: "unauthorized" }, 401);
  return json(await loadAccount(pool, user));
}

/** Verse des parties dans le compte. PUT { entries, versus?, full? } : full (synchro du chargement) renvoie tout le compte,
 * sinon seulement ce qui a changé. */
export async function PUT(request: Request) {
  const pool = db();
  const user = await userId(request);
  if (!pool || !user) return json({ error: "unauthorized" }, 401);
  const text = await readBody(request, MAX_BODY_BYTES);
  if (text === null) return json({ error: "too large" }, 413);
  const body = parseJson(text);
  if (body === undefined) return json({ error: "bad json" }, 400);
  const entries = parseEntries(body, todayKey(), SLUGS);
  const versus = parseVersus(body);
  if (!entries || !versus) return json({ error: "bad entries" }, 400);
  const full = (body as { full?: unknown }).full === true;
  return json(await saveToAccount(pool, user, entries, versus, full));
}
