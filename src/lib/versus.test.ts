import { test } from "node:test";
import assert from "node:assert/strict";
import { CODE_ALPHABET, defaultPseudo, matchWinner, newCode, parseCreate, roundResult, type Side } from "./versus.ts";

const playing = (attempts: number): Side => ({ attempts, gaveUp: false });
const found = (attempts: number, foundAt: number): Side => ({ attempts, foundAt, gaveUp: false });
const gaveUp = (attempts = 0): Side => ({ attempts, gaveUp: true });

test("roundResult : pas fini tant que personne n'a trouvé ni abandonné", () => {
  assert.deepEqual(roundResult([playing(0), playing(0)]), { done: false });
  assert.deepEqual(roundResult([playing(4), playing(2)]), { done: false });
});

test("roundResult : trouvé, l'autre ne peut plus faire mieux → fini", () => {
  assert.deepEqual(roundResult([found(3, 9000), playing(3)]), { done: true, winner: 0 });
  // B trouverait au mieux en 3, à égalité, mais forcément après A : A gagne déjà.
  assert.deepEqual(roundResult([found(3, 9000), playing(2)]), { done: true, winner: 0 });
});

test("roundResult : trouvé, l'autre peut encore faire mieux → pas fini", () => {
  assert.deepEqual(roundResult([found(4, 9000), playing(2)]), { done: false });
  assert.deepEqual(roundResult([playing(1), found(5, 100)]), { done: false });
});

test("roundResult : les deux ont trouvé → moins d'essais, puis le plus rapide", () => {
  assert.deepEqual(roundResult([found(4, 1000), found(3, 9000)]), { done: true, winner: 1 });
  assert.deepEqual(roundResult([found(3, 8000), found(3, 9000)]), { done: true, winner: 0 });
});

test("roundResult : abandon", () => {
  assert.deepEqual(roundResult([gaveUp(), playing(0)]), { done: true, winner: 1 });
  assert.deepEqual(roundResult([found(2, 500), gaveUp(1)]), { done: true, winner: 0 });
  assert.deepEqual(roundResult([gaveUp(3), gaveUp(2)]), { done: true, winner: null });
});

test("matchWinner : premier à (N+1)/2", () => {
  assert.equal(matchWinner([3, 1], 5), 0);
  assert.equal(matchWinner([3, 3], 7), null);
  assert.equal(matchWinner([0, 4], 7), 1);
  assert.equal(matchWinner([5, 4], 9), 0);
  assert.equal(matchWinner([2, 2], 5), null);
});

test("newCode : 8 caractères lisibles, sans 0 O 1 I L", () => {
  for (let i = 0; i < 1000; i++) {
    const c = newCode();
    assert.match(c, /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/);
  }
  assert.equal(CODE_ALPHABET.length, 31);
});

test("parseCreate : réglages valides, sinon null", () => {
  const slugs = new Set(["a", "b", "c", "d", "e", "f"]);
  assert.deepEqual(parseCreate({ slugs: ["a", "b"], bestOf: 5, pseudo: "Lydo" }, slugs), { slugs: ["a", "b"], bestOf: 5, pseudo: "Lydo" });
  for (const bad of [
    { slugs: [], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["a", "b", "c", "d", "e", "f"], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["a", "a"], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["zzz"], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["a"], bestOf: 3, pseudo: "Lydo" },
    { slugs: ["a"], bestOf: 5, pseudo: "ab" },
    null,
  ]) {
    assert.equal(parseCreate(bad, slugs), null, JSON.stringify(bad));
  }
});

test("defaultPseudo : saisi, sinon celui du compte, sinon le dernier utilisé", () => {
  assert.equal(defaultPseudo(null, "", "Lydo"), "Lydo");
  assert.equal(defaultPseudo(null, null, "Lydo"), "Lydo");
  assert.equal(defaultPseudo(null, "Compte", "Lydo"), "Compte");
  assert.equal(defaultPseudo("", "Compte", "Lydo"), "");
});
