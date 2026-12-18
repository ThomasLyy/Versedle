import { seatOf, setReady, view, withRoom } from "@/lib/versus-db";
import { json } from "@/lib/http";
import { langOf, readJson, roomContext, tokenOf } from "@/lib/versus-http";

/** Prêt pour la manche n (pendant le récap qui la précède) : POST { n, lang }. Les deux prêts : elle démarre 3 s plus tard. */
export async function POST(request: Request, ctx: RouteContext<"/api/versus/[code]/ready">) {
  const room = await roomContext(ctx);
  if (room.error) return room.error;
  const body = await readJson(request);
  if (typeof body?.n !== "number") return json({ error: "bad request" }, 400);
  const n = body.n;
  const lang = langOf(body.lang);
  const result = await withRoom(room.pool, room.code, async (c, r) => {
    const seat = await seatOf(c, r.code, tokenOf(request, r.code));
    if (seat === null) return { status: 403 };
    if (r.status !== "playing" || !(await setReady(c, r, n, seat))) return { status: 409 };
    return { state: await view(c, r.code, seat, lang) };
  });
  if (!result) return json({ error: "not found" }, 404);
  return "state" in result ? json(result.state) : json({ error: "refused" }, result.status);
}
