import { heartbeat, seatOf, view, withRoom } from "@/lib/versus-db";
import { json, langOf, roomContext, tokenOf } from "@/lib/versus-http";

/** État du salon, interrogé chaque seconde : sert aussi de signe de vie. GET ?lang=fr */
export async function GET(request: Request, ctx: RouteContext<"/api/versus/[code]">) {
  const room = await roomContext(ctx);
  if ("error" in room) return room.error;
  const lang = langOf(new URL(request.url).searchParams.get("lang"));
  const state = await withRoom(room.pool, room.code, async (c, r) => {
    const seat = await seatOf(c, r.code, tokenOf(request, r.code));
    await heartbeat(c, r, seat);
    return view(c, r.code, seat, lang);
  });
  return state ? json(state) : json({ error: "not found" }, 404);
}
