import { test } from "node:test";
import assert from "node:assert/strict";
import { rankedUpdate, type Stored } from "./ranked.ts";

const stored = (guesses: string[], extra: Partial<NonNullable<Stored>> = {}): Stored => ({ guesses, eligible: true, won: false, revealed: false, ...extra });

test("rankedUpdate : premier essai connecté → partie classée", () => {
  assert.deepEqual(rankedUpdate(null, ["a"], false), { guesses: ["a"], eligible: true, revealed: false });
  assert.deepEqual(rankedUpdate(null, [], false), { guesses: [], eligible: true, revealed: false });
});

test("rankedUpdate : partie commencée sans compte → hors classement", () => {
  assert.deepEqual(rankedUpdate(null, ["a", "b"], false), { guesses: ["a", "b"], eligible: false, revealed: false });
});

test("rankedUpdate : un essai de plus est ajouté", () => {
  assert.deepEqual(rankedUpdate(stored(["a"]), ["a", "b"], false), { guesses: ["a", "b"], eligible: true, revealed: false });
});

test("rankedUpdate : historique réécrit, raccourci ou dupliqué → le serveur garde le sien", () => {
  for (const sent of [["c", "b", "d"], ["a"], ["a", "b", "b"], ["a", "b", "c", "d"]]) {
    assert.deepEqual(rankedUpdate(stored(["a", "b"]), sent, false).guesses, ["a", "b"], sent.join());
  }
});

test("rankedUpdate : rien n'est ajouté après la victoire ou la révélation", () => {
  assert.deepEqual(rankedUpdate(stored(["a"], { won: true }), ["a", "b"], false).guesses, ["a"]);
  assert.deepEqual(rankedUpdate(stored(["a"], { revealed: true }), ["a", "b"], false).guesses, ["a"]);
});

test("rankedUpdate : révéler marque la partie", () => {
  assert.deepEqual(rankedUpdate(stored(["a", "b"]), ["a", "b"], true), { guesses: ["a", "b"], eligible: true, revealed: true });
});

test("rankedUpdate : une partie hors classement le reste", () => {
  assert.equal(rankedUpdate(stored(["a", "b"], { eligible: false }), ["a", "b", "c"], false).eligible, false);
});
