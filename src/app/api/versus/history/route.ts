import { db } from "@/lib/db";
import { json } from "@/lib/http";
import { userId } from "@/lib/session";
import { versusHistory } from "@/lib/versus-db";

/** Affrontements du compte connecté contre d'autres comptes. */
export async function GET(request: Request) {
  const pool = db();
  const user = await userId(request);
  if (!pool || !user) return json({ error: "unauthorized" }, 401);
  return json(await versusHistory(pool, user));
}
