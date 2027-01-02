import { test } from "node:test";
import assert from "node:assert/strict";
import { games } from "../games/index.ts";
import { answerId } from "./game.ts";
import { CODE_ALPHABET, defaultPseudo, drawable, matchWinner, newCode, parseCreate, raceRanking, roundResult, standings, type Side } from "./versus.ts";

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

test("raceRanking : essais, puis vitesse ; abandons non classés", () => {
  assert.deepEqual(raceRanking([found(3, 900), found(2, 5000), found(3, 800), gaveUp(1)]), [1, 2, 0]);
  assert.deepEqual(raceRanking([gaveUp(), gaveUp(), gaveUp()]), []);
});

test("raceRanking : fini dès que le dernier en jeu ne peut plus gagner de place", () => {
  assert.equal(raceRanking([found(2, 100), playing(5), playing(5)]), null); // ils se disputent encore la 2e place
  assert.equal(raceRanking([found(2, 100), found(5, 100), playing(3)]), null); // en 4, il passerait 2e
  assert.deepEqual(raceRanking([found(2, 100), found(5, 100), playing(4)]), [0, 1, 2]);
  assert.deepEqual(raceRanking([gaveUp(2), playing(0), gaveUp()]), [1]); // seul en piste
  assert.equal(raceRanking([playing(0), playing(0)]), null);
});

test("standings : points, puis places d'honneur, puis dernière manche", () => {
  assert.deepEqual(standings([[1, 0], [1]], 3), [{ seat: 1, points: 30 }, { seat: 0, points: 12 }, { seat: 2, points: 0 }]);
  // 20 points partout : 15 + 5 contre 10 + 10.
  const tie = standings([[0, 2, 1, 3, 4, 5, 6, 7], [3, 2, 1, 4, 5, 6, 7, 0]], 8);
  assert.deepEqual(tie.filter((r) => r.points === 20).map((r) => r.seat), [0, 1]);
  // Mêmes places échangées : la dernière manche départage.
  assert.deepEqual(standings([[0, 1], [1, 0]], 2).map((r) => r.seat), [1, 0]);
  assert.deepEqual(standings([], 2).map((r) => r.points), [0, 0]);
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
  assert.deepEqual(parseCreate({ slugs: ["a", "b"], bestOf: 3, drawOnTie: false, pseudo: "Lydo" }, slugs), { slugs: ["a", "b"], race: false, bestOf: 3, drawOnTie: false, pseudo: "Lydo" });
  // Sans réglage (page d'avant la mise à jour) : manche nulle.
  assert.deepEqual(parseCreate({ slugs: ["a"], bestOf: 5, pseudo: "Lydo" }, slugs), { slugs: ["a"], race: false, bestOf: 5, drawOnTie: true, pseudo: "Lydo" });
  assert.equal(parseCreate({ slugs: ["a"], race: true, bestOf: 10, pseudo: "Lydo" }, slugs)?.race, true);
  for (const bad of [
    { slugs: [], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["a", "b", "c", "d", "e", "f"], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["a", "a"], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["zzz"], bestOf: 5, pseudo: "Lydo" },
    { slugs: ["a"], bestOf: 4, pseudo: "Lydo" },
    { slugs: ["a"], bestOf: 10, pseudo: "Lydo" },
    { slugs: ["a"], race: true, bestOf: 9, pseudo: "Lydo" },
    { slugs: ["a"], race: "oui", bestOf: 5, pseudo: "Lydo" },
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

test("drawable : tout le calendrier, à venir compris, sans doublon ni la réponse du jour même déjà sortie", () => {
  const schedule = { start: "2026-12-10", days: ["a", "b", "c", "a", "d", "e"] };
  assert.deepEqual(drawable({ schedule }, "2026-12-13"), ["b", "c", "d", "e"]); // 13→a est la réponse du jour, déjà sortie le 10
  assert.deepEqual(drawable({ schedule }, "2026-12-10"), ["b", "c", "d", "e"]);
});

test("drawable : LoL donne tous ses champions sauf la réponse du jour, dès le lancement", () => {
  const lol = games.find((g) => g.slug === "lol")!;
  assert.equal(drawable(lol, lol.schedule.start).length, new Set(lol.schedule.days).size - 1);
  assert.ok(drawable(lol, lol.schedule.start).length > 160);
});

test("drawable : un palier donne tous ses persos sauf les réponses du jour", () => {
  const def = games.find((g) => g.slug === "pokemon")!;
  const today = "2026-12-24";
  const ids = drawable(def, today, 1);
  assert.ok(ids.length > 130 && ids.length < 151);
  for (const s of [def.schedule, ...Object.values(def.genSchedules!)]) assert.ok(!ids.includes(answerId(s, today)!));
});
