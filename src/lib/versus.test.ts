import { test } from "node:test";
import assert from "node:assert/strict";
import { games } from "../games/index.ts";
import { answerId } from "./game.ts";
import { CODE_ALPHABET, defaultPseudo, drawable, matchWinner, pastAnswers, newCode, parseCreate, roundResult, type Side } from "./versus.ts";

const playing = (attempts: number): Side => ({ attempts, gaveUp: false });
const found = (attempts: number, foundAt: number): Side => ({ attempts, foundAt, gaveUp: false });
const gaveUp = (attempts = 0): Side => ({ attempts, gaveUp: true });

test("roundResult : pas fini tant que personne n'a trouvé ni abandonné", () => {
  for (const tie of [true, false]) {
    assert.deepEqual(roundResult([playing(0), playing(0)], tie), { done: false });
    assert.deepEqual(roundResult([playing(4), playing(2)], tie), { done: false });
  }
});

test("roundResult, égalité = manche nulle : l'autre joue jusqu'au même nombre d'essais", () => {
  // A trouve en 3 : B (2 essais) a encore droit à son 3e.
  assert.deepEqual(roundResult([found(3, 9000), playing(2)], true), { done: false });
  assert.deepEqual(roundResult([found(3, 9000), playing(3)], true), { done: true, winner: 0 });
  assert.deepEqual(roundResult([found(3, 9000), found(3, 12000)], true), { done: true, winner: null });
  assert.deepEqual(roundResult([found(3, 9000), found(2, 12000)], true), { done: true, winner: 1 });
});

test("roundResult, égalité = le plus rapide : fini dès que l'autre ne peut plus faire strictement mieux", () => {
  assert.deepEqual(roundResult([found(3, 9000), playing(3)], false), { done: true, winner: 0 });
  // B trouverait au mieux en 3, à égalité, mais forcément après A : A gagne déjà.
  assert.deepEqual(roundResult([found(3, 9000), playing(2)], false), { done: true, winner: 0 });
  assert.deepEqual(roundResult([found(4, 9000), playing(2)], false), { done: false });
  assert.deepEqual(roundResult([playing(1), found(5, 100)], false), { done: false });
  assert.deepEqual(roundResult([found(4, 1000), found(3, 9000)], false), { done: true, winner: 1 });
  assert.deepEqual(roundResult([found(3, 8000), found(3, 9000)], false), { done: true, winner: 0 });
});

test("roundResult : abandon", () => {
  for (const tie of [true, false]) {
    assert.deepEqual(roundResult([gaveUp(), playing(0)], tie), { done: true, winner: 1 });
    assert.deepEqual(roundResult([found(2, 500), gaveUp(1)], tie), { done: true, winner: 0 });
    assert.deepEqual(roundResult([gaveUp(3), gaveUp(2)], tie), { done: true, winner: null });
  }
});

test("matchWinner : premier à (N+1)/2", () => {
  assert.equal(matchWinner([2, 1], 3), 0);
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
  assert.deepEqual(parseCreate({ slugs: ["a", "b"], bestOf: 3, drawOnTie: false, pseudo: "Lydo" }, slugs), { slugs: ["a", "b"], bestOf: 3, drawOnTie: false, pseudo: "Lydo" });
  // Sans réglage (page d'avant la mise à jour) : manche nulle.
  assert.deepEqual(parseCreate({ slugs: ["a"], bestOf: 5, pseudo: "Lydo" }, slugs), { slugs: ["a"], bestOf: 5, drawOnTie: true, pseudo: "Lydo" });
  for (const bad of [
    { slugs: [], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["a", "b", "c", "d", "e", "f"], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["a", "a"], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["zzz"], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["a"], bestOf: 4, pseudo: "Lydo" },
    { slugs: ["a"], bestOf: 5, drawOnTie: "oui", pseudo: "Lydo" },
    { slugs: ["a"], bestOf: 5, pseudo: "ab" },
    { slugs: ["a"], bestOf: 5, pseudo: "Lydo", gen: 9 },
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

test("pastAnswers : réponses des jours passés seulement (ni celle du jour, ni les suivantes), sans doublon", () => {
  const schedule = { start: "2026-12-10", days: ["a", "b", "a", "c", "d", "e", "f"] };
  assert.deepEqual(pastAnswers(schedule, "2026-12-14"), ["a", "b", "c"]); // 10→a 11→b 12→a 13→c ; 14→d est celle du jour
  assert.deepEqual(pastAnswers(schedule, "2026-12-10"), []);
  assert.deepEqual(pastAnswers(schedule, "2026-12-01"), []);
  // Calendrier épuisé (il reboucle) : tout est passé, sauf la réponse du jour (173 jours → indice 5, « e »).
  assert.deepEqual(pastAnswers(schedule, "2027-06-01"), ["a", "b", "c", "d", "f"]);
});

test("pastAnswers : calendrier qui se répète, la réponse du jour déjà sortie un jour passé reste exclue", () => {
  const schedule = { start: "2026-12-10", days: ["a", "b", "c", "a"] };
  // 10→a 11→b 12→c ; 13→a est la réponse du jour : « a » ne doit pas sortir, même s'il est déjà passé.
  assert.deepEqual(pastAnswers(schedule, "2026-12-13"), ["b", "c"]);
});

test("drawable : un palier donne tous ses persos sauf les réponses du jour ; univers sans palier inchangé", () => {
  const def = games.find((g) => g.slug === "pokemon")!;
  const today = "2026-12-24";
  const ids = drawable(def, today, 1);
  assert.ok(ids.length > 130 && ids.length < 151);
  for (const s of [def.schedule, ...Object.values(def.genSchedules!)]) assert.ok(!ids.includes(answerId(s, today)!));
  const other = games.find((g) => g.slug === "monster-hunter")!;
  assert.deepEqual(drawable(other, today, 1), pastAnswers(other.schedule, today));
});
