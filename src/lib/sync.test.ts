import { test } from "node:test";
import assert from "node:assert/strict";
import { mergePlay } from "./sync.ts";
import { parsePlay, type Play } from "./game.ts";

const p = (guesses: string[], won = false, extra: Partial<Play> = {}): Play => ({ guesses, won, late: false, ...extra });

test("mergePlay : gagnée > en cours, moins d'essais, révélée > en cours, plus avancée", () => {
  assert.deepEqual(mergePlay(p(["a", "b", "c", "d"], true), p(["x", "y"])), p(["a", "b", "c", "d"], true));
  assert.deepEqual(mergePlay(p(["x", "y"]), p(["a", "b", "c", "d"], true)), p(["a", "b", "c", "d"], true));
  assert.deepEqual(mergePlay(p(["a", "b", "c"], true), p(["a", "b", "c", "d", "e"], true)), p(["a", "b", "c"], true));
  assert.deepEqual(mergePlay(p(["a"], false, { revealed: "z" }), p(["a", "b", "c"])), p(["a"], false, { revealed: "z" }));
  assert.deepEqual(mergePlay(p(["a"]), p(["a", "b", "c"])), p(["a", "b", "c"]));
});

test("parsePlay : valide, tolérant sur les champs, null si inutilisable", () => {
  assert.deepEqual(parsePlay({ guesses: ["a"], won: true, late: false }), p(["a"], true));
  assert.equal(parsePlay({ guesses: "a" }), null);
  assert.equal(parsePlay(null), null);
  assert.deepEqual(parsePlay({ guesses: [1, "a"], won: "oui" }), p(["a"]));
  assert.deepEqual(parsePlay({ guesses: [], won: false, late: true, revealed: "z", kept: true }), { guesses: [], won: false, late: true, revealed: "z", kept: true });
});
