import { userId } from "@/lib/session";
import { createRoom, seatOf, withRoom } from "@/lib/versus-db";
import { json } from "@/lib/http";
import { roomContext, tokenCookie, tokenOf } from "@/lib/versus-http";

/** Revanche : POST → { code } d'un nouveau salon aux mêmes réglages (créé une seule fois ; les autres le rejoignent). */
export async function POST(request: Request, ctx: RouteContext<"/api/versus/[code]/rematch">) {
  const room = await roomContext(ctx);
  if (room.error) return room.error;
  const user = await userId(request);
  const result = await withRoom(room.pool, room.code, async (c, r) => {
    const seat = await seatOf(c, r.code, tokenOf(request, r.code));
    if (seat === null || r.status !== "finished") return { status: 409 };
    if (r.rematch) return { code: r.rematch };
    const { rows } = await c.query<{ pseudo: string }>("select pseudo from versus_players where code = $1 and seat = $2", [r.code, seat]);
    const created = await createRoom(c, r.slugs, r.race, r.best_of, r.draw_on_tie, rows[0].pseudo, user, r.max_gen);
    await c.query("update versus_rooms set rematch = $2 where code = $1", [r.code, created.code]);
    return created;
  });
  if (!result) return json({ error: "not found" }, 404);
  if ("status" in result) return json({ error: "refused" }, result.status);
  return json({ code: result.code }, 200, "token" in result && result.token ? tokenCookie(result.code, result.token) : {});
}
