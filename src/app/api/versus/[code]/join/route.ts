import { userId } from "@/lib/session";
import { MAX_RACERS, parsePseudo } from "@/lib/versus";
import { hashToken, newToken, seatOf, startRound, view, withRoom } from "@/lib/versus-db";
import { json } from "@/lib/http";
import { langOf, readJson, roomContext, tokenCookie, tokenOf } from "@/lib/versus-http";

/** Rejoindre un salon : POST { pseudo, lang }. Duel : siège 1 et lancement de la 1re manche. Course : siège suivant, tant qu'elle
 * n'est pas lancée. 409 si le salon est complet ou la partie commencée. */
export async function POST(request: Request, ctx: RouteContext<"/api/versus/[code]/join">) {
  const room = await roomContext(ctx);
  if (room.error) return room.error;
  const body = await readJson(request);
  const pseudo = parsePseudo(body?.pseudo);
  if (!pseudo) return json({ error: "bad pseudo" }, 400);
  const lang = langOf(body?.lang);
  const user = await userId(request);
  const token = newToken();
  const result = await withRoom(room.pool, room.code, async (c, r) => {
    const already = await seatOf(c, r.code, tokenOf(request, r.code));
    if (already !== null) return { state: await view(c, r.code, already, lang) };
    if (r.status !== "waiting") return { full: true };
    // Course : la place d'un joueur parti depuis 2 min (jamais celle du créateur) est reprise, sinon la suivante.
    const { rows } = await c.query<{ count: number; free: number | null }>(
      "select count(*)::int as count, min(seat) filter (where seat > 0 and last_seen < now() - interval '2 minutes') as free from versus_players where code = $1",
      [r.code],
    );
    const seat = rows[0].free ?? rows[0].count;
    if (seat >= (r.race ? MAX_RACERS : 2)) return { full: true };
    await c.query(
      `insert into versus_players (code, seat, token_hash, pseudo, user_id) values ($1, $2, $3, $4, $5)
       on conflict (code, seat) do update set token_hash = excluded.token_hash, pseudo = excluded.pseudo, user_id = excluded.user_id, last_seen = now()`,
      [r.code, seat, hashToken(token), pseudo, user],
    );
    if (!r.race) {
      await c.query("update versus_rooms set status = 'playing' where code = $1", [r.code]);
      await startRound(c, r, 1, 3000);
    }
    return { state: await view(c, r.code, seat, lang), joined: true };
  });
  if (!result) return json({ error: "not found" }, 404);
  if ("full" in result) return json({ error: "full" }, 409);
  return json(result.state, 200, result.joined ? tokenCookie(room.code, token) : {});
}
