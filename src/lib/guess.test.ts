import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, isRankedDay, parseGuessRequest } from "./guess.ts";
import type { Game } from "./game.ts";

const game: Game = {
  slug: "g",
  title: "G",
  accent: "#fff",
  description: "",
  start: "2026-12-01",
  attributes: [
    { key: "t", label: "Type", kind: "exact" },
    { key: "h", label: "Taille", kind: "ordered" },
  ],
  characters: [
    { id: "A", name: "A", t: "Feu", h: 2 },
    { id: "B", name: "B", t: "Eau", h: 1 },
    { id: "C", name: "C", t: "Feu", h: 3 },
    { id: "D", name: "D", t: "Eau", h: 2 },
    { id: "E", name: "E", t: "Air", h: 2 },
    { id: "F", name: "F", t: "Air", h: 5 },
  ],
};
const req = (guesses: string[], extra = {}) => ({ game: "g", day: "2026-12-16", lang: "fr" as const, guesses, ...extra });
const TODAY = "2026-12-16";

test("evaluate : un faux essai donne ses couleurs, sans la réponse", () => {
  assert.deepEqual(evaluate(game, "A", req(["B"]), TODAY), { rows: [["wrong", "higher"]], won: false });
});

test("evaluate : la bonne réponse gagne et la donne", () => {
  assert.deepEqual(evaluate(game, "A", req(["B", "A"]), TODAY), {
    rows: [["wrong", "higher"], ["correct", "correct"]],
    won: true,
    answer: "A",
  });
});

test("evaluate : révélation le jour même seulement après 5 essais, d'emblée sur un jour passé", () => {
  assert.equal(evaluate(game, "A", req(["B", "C", "D", "E"], { reveal: true }), TODAY)?.answer, undefined);
  assert.equal(evaluate(game, "A", req(["B", "C", "D", "E", "F"], { reveal: true }), TODAY)?.answer, "A");
  assert.equal(evaluate(game, "A", req([], { reveal: true, day: "2026-12-10" }), TODAY)?.answer, "A");
});

test("evaluate : id inconnu ou essai après la victoire → null", () => {
  assert.equal(evaluate(game, "A", req(["Z"]), TODAY), null);
  assert.equal(evaluate(game, "A", req(["A", "B"]), TODAY), null);
});

test("parseGuessRequest : refuse les corps douteux", () => {
  assert.deepEqual(parseGuessRequest(req(["A"])), req(["A"]));
  assert.deepEqual(parseGuessRequest({ ...req(["A"]), reveal: true }), { ...req(["A"]), reveal: true });
  for (const bad of [null, {}, req(["A", "A"]), { ...req([]), guesses: [1] }, { ...req([]), day: "x" }, { ...req([]), lang: "de" }, req(Array.from({ length: 501 }, (_, i) => `x${i}`))]) {
    assert.equal(parseGuessRequest(bad), null, JSON.stringify(bad)?.slice(0, 60));
  }
});

test("isRankedDay : l'énigme du jour, ou celle de demain demandée juste avant minuit", () => {
  assert.equal(isRankedDay("2026-12-15", "2026-12-16"), false);
  assert.equal(isRankedDay("2026-12-16", "2026-12-16"), true);
  assert.equal(isRankedDay("2026-12-17", "2026-12-16"), true);
});
