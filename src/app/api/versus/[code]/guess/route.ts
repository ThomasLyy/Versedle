import { localGame } from "@/lib/answers";
import { MAX_ID } from "@/lib/guess";
import { heartbeat, seatOf, settle, view, withRoom } from "@/lib/versus-db";
import { json } from "@/lib/http";
import { langOf, readJson, roomContext, tokenOf } from "@/lib/versus-http";

/** Un essai dans la manche n : POST { n, guess, lang }. Refusé hors de la manche en cours ou après avoir trouvé/abandonné. */
export async function POST(request: Request, ctx: RouteContext<"/api/versus/[code]/guess">) {
  const room = await roomContext(ctx);
  if (room.error) return room.error;
  const body = await readJson(request);
  const n = body?.n;
  const guess = body?.guess;
  if (typeof n !== "number" || typeof guess !== "string" || guess.length > MAX_ID) return json({ error: "bad request" }, 400);
  const lang = langOf(body?.lang);
  const result = await withRoom(room.pool, room.code, async (c, r) => {
    const seat = await seatOf(c, r.code, tokenOf(request, r.code));
    if (seat === null) return { status: 403 };
    await heartbeat(c, r, seat); // d'abord : un essai après la fin du chrono est refusé
    if (r.status !== "playing") return { status: 409 };
    const { rows } = await c.query<{ n: number; slug: string; answer: string; started: boolean; ended: boolean; gave_up: boolean[] }>(
      `select n, slug, answer, started_at <= now() as started, ended_at is not null as ended, gave_up
       from versus_rounds where code = $1 order by n desc limit 1`,
      [r.code],
    );
    const round = rows[0];
    if (!round || round.n !== n || !round.started || round.ended || round.gave_up[seat]) return { status: 409 };
    if (!localGame(round.slug, lang, r.max_gen ?? undefined)?.characters.some((ch) => ch.id === guess)) return { status: 400 };
    const mine = await c.query<{ guess: string }>("select guess from versus_guesses where code = $1 and n = $2 and seat = $3", [r.code, n, seat]);
    const tried = mine.rows.map((g) => g.guess);
    if (tried.includes(round.answer) || tried.includes(guess)) return { status: 409 };
    await c.query("insert into versus_guesses (code, n, seat, k, guess) values ($1, $2, $3, $4, $5)", [r.code, n, seat, tried.length, guess]);
    await settle(c, r);
    return { state: await view(c, r.code, seat, lang) };
  });
  if (!result) return json({ error: "not found" }, 404);
  return "state" in result ? json(result.state) : json({ error: "refused" }, result.status);
}
