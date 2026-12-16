import { seatOf, settle, view, withRoom } from "@/lib/versus-db";
import { json } from "@/lib/http";
import { langOf, readJson, roomContext, tokenOf } from "@/lib/versus-http";

/** Abandonner la manche n : POST { n, lang }. Elle est perdue (nulle si les deux abandonnent). */
export async function POST(request: Request, ctx: RouteContext<"/api/versus/[code]/give-up">) {
  const room = await roomContext(ctx);
  if (room.error) return room.error;
  const body = await readJson(request);
  if (typeof body?.n !== "number") return json({ error: "bad request" }, 400);
  const n = body.n;
  const lang = langOf(body.lang);
  const result = await withRoom(room.pool, room.code, async (c, r) => {
    const seat = await seatOf(c, r.code, tokenOf(request, r.code));
    if (seat === null) return { status: 403 };
    if (r.status !== "playing") return { status: 409 };
    const updated = await c.query(
      `update versus_rounds set gave_up[$3 + 1] = true
       where code = $1 and n = $2 and ended_at is null and started_at <= now()
         and n = (select max(n) from versus_rounds where code = $1)`,
      [r.code, n, seat],
    );
    if (!updated.rowCount) return { status: 409 };
    await settle(c, r);
    return { state: await view(c, r.code, seat, lang) };
  });
  if (!result) return json({ error: "not found" }, 404);
  return "state" in result ? json(result.state) : json({ error: "refused" }, result.status);
}
