import { heartbeat, seatOf, startRace, view, withRoom } from "@/lib/versus-db";
import { json } from "@/lib/http";
import { langOf, readJson, roomContext, tokenOf } from "@/lib/versus-http";

/** Lancer la course : POST { lang }. Réservé au créateur (ou au suivant s'il est parti), à partir de 2 joueurs. */
export async function POST(request: Request, ctx: RouteContext<"/api/versus/[code]/start">) {
  const room = await roomContext(ctx);
  if (room.error) return room.error;
  const lang = langOf((await readJson(request))?.lang);
  const result = await withRoom(room.pool, room.code, async (c, r) => {
    const seat = await seatOf(c, r.code, tokenOf(request, r.code));
    if (seat === null) return { status: 403 };
    await heartbeat(c, r, seat);
    if (!(await startRace(c, r, seat))) return { status: 409 };
    return { state: await view(c, r.code, seat, lang) };
  });
  if (!result) return json({ error: "not found" }, 404);
  return "state" in result ? json(result.state) : json({ error: "refused" }, result.status);
}
