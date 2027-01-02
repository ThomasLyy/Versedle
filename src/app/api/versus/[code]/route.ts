import { heartbeat, poll, seatOf, snapshot, touch, view, withRoom } from "@/lib/versus-db";
import { json } from "@/lib/http";
import { langOf, roomContext, tokenOf } from "@/lib/versus-http";

/** État du salon, interrogé chaque seconde par chaque joueur : lecture sans verrou, signe de vie écrit toutes les 10 s.
 * GET ?lang=fr */
export async function GET(request: Request, ctx: RouteContext<"/api/versus/[code]">) {
  const room = await roomContext(ctx);
  if (room.error) return room.error;
  const { pool, code } = room;
  const lang = langOf(new URL(request.url).searchParams.get("lang"));
  const token = tokenOf(request, code);
  const read = await snapshot(pool, code, async (c) => {
    const seat = await seatOf(c, code, token);
    return { seat, ...(await poll(c, code, seat, lang)) };
  });
  if (!read) return json({ error: "not found" }, 404);
  const { seat } = read;
  let { state } = read;
  if (seat !== null) await touch(pool, code, seat);
  // Chrono écoulé ou joueur parti : on l'applique sous verrou, rarement.
  if (seat !== null && read.due) {
    state = (await withRoom(pool, code, async (c, r) => (await heartbeat(c, r, seat), view(c, code, seat, lang)))) ?? state;
  }
  return json(state);
}
