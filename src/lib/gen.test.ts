import { test } from "node:test";
import assert from "node:assert/strict";
import { games } from "../games/index.ts";
import { parsePlay, localizeGame } from "./game.ts";
import { GENS, isGen, limitGame, parseGenPick, preferredGen } from "./gen.ts";
import { parseGuessRequest } from "./guess.ts";

test("isGen : entier de 1 à 8", () => {
  assert.ok([1, 8].every(isGen));
  assert.ok(![0, 9, 1.5, "3", null, undefined].some(isGen));
});

test("preferredGen : le plus récent, le choix explicite à égalité, « toutes » est un vrai choix", () => {
  assert.equal(preferredGen(null, null), undefined);
  assert.equal(preferredGen(null, { day: "2026-12-20", gen: 3 }), 3);
  assert.equal(preferredGen({ day: "2026-12-20", gen: 2 }, { day: "2026-12-21", gen: 3 }), 3);
  assert.equal(preferredGen({ day: "2026-12-21" }, { day: "2026-12-21", gen: 3 }), undefined);
});

test("parseGenPick, parsePlay, parseGuessRequest : palier gardé s'il est valide", () => {
  assert.deepEqual(parseGenPick('{"day":"2026-12-20","gen":3}'), { day: "2026-12-20", gen: 3 });
  assert.deepEqual(parseGenPick('{"day":"2026-12-20","gen":12}'), { day: "2026-12-20" });
  assert.equal(parseGenPick("{"), null);
  assert.deepEqual(parsePlay({ guesses: [], gen: 3 }), { guesses: [], won: false, late: false, gen: 3 });
  assert.deepEqual(parsePlay({ guesses: [], gen: 9 }), { guesses: [], won: false, late: false });
  const req = { game: "pokemon", day: "2026-12-20", lang: "fr", guesses: [] };
  assert.deepEqual(parseGuessRequest({ ...req, gen: 3 }), { ...req, gen: 3 });
  assert.equal(parseGuessRequest({ ...req, gen: 9 }), null);
});

test("Pokémon : chaque palier a son calendrier, dont les réponses sont dans le palier ; le client ne le reçoit pas", () => {
  const def = games.find((g) => g.slug === "pokemon")!;
  const game = localizeGame(def, "fr");
  assert.equal(game.gens, true);
  assert.ok(!JSON.stringify(game).includes('"days"'));
  assert.equal(limitGame(game, 1).characters.length, 151);
  assert.equal(limitGame(game), game);
  for (let gen = 1; gen <= GENS; gen++) {
    const ids = new Set(limitGame(game, gen).characters.map((c) => c.id));
    const schedule = def.genSchedules![gen];
    assert.equal(schedule.start, def.schedule.start);
    assert.ok(schedule.days.every((id) => ids.has(id)), `gen ${gen}`);
  }
});

test("/api/guess : la réponse et les persos viennent du palier ; univers sans palier refusé", async () => {
  const { POST } = await import("../app/api/guess/route.ts");
  const { puzzle } = await import("./answers.ts");
  const day = "2026-12-02";
  const send = async (body: object) => {
    const r = await POST(new Request("http://localhost/api/guess", { method: "POST", body: JSON.stringify({ game: "pokemon", day, lang: "fr", ...body }) }));
    return { status: r.status, body: await r.json() };
  };
  const { answer } = puzzle("pokemon", day, "fr", 1)!;
  const won = await send({ guesses: [answer], gen: 1 });
  assert.equal(won.body.won, true);
  assert.equal(won.body.answer, answer);
  assert.equal((await send({ guesses: ["Chikorita"], gen: 1 })).status, 400);
  assert.equal((await send({ guesses: ["Chikorita"], gen: 2 })).status, 200);
  assert.equal((await send({ game: "naruto", guesses: [], gen: 1 })).status, 404);
});
