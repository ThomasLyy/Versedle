import { test } from "node:test";
import assert from "node:assert/strict";
import { duplicateNames, extend, offScale } from "./schedule.mjs";

const ids = ["A", "B", "C", "D", "E"];

test("extend : un cycle = chaque perso une fois", () => {
  const { days } = extend({ start: "2026-12-01", days: [] }, ids, "2026-12-01");
  assert.ok(days.length >= 400);
  for (let i = 0; i + 5 <= days.length; i += 5) assert.deepEqual([...days.slice(i, i + 5)].sort(), ids);
  for (let i = 1; i < days.length; i++) assert.notEqual(days[i], days[i - 1]);
});

test("extend : jours figés intacts, nouveau perso dans la suite du cycle, perso retiré remplacé sur place", () => {
  const old = { start: "2026-12-01", days: ["A", "B", "C", "D", "E", "A", "B"] };
  // Aujourd'hui = 2026-12-02 : figés jusqu'au 2026-12-05 (index 4) inclus.
  const { days } = extend(old, ["A", "B", "C", "D", "F"], "2026-12-02");
  assert.deepEqual(days.slice(0, 4), ["A", "B", "C", "D"]);
  assert.ok(["A", "B", "C", "D", "F"].includes(days[4])); // E retiré
  assert.ok(days.slice(4, 6).includes("F")); // F finit le 1er cycle
});

test("duplicateNames : même nom sans accents ni casse, dans l'une ou l'autre langue", () => {
  assert.deepEqual(duplicateNames([{ name: "Mew" }, { name: "Mewtwo" }]), []);
  assert.deepEqual(duplicateNames([{ name: { fr: "Pikachu", en: "Pikachu" } }, { name: { fr: "pikachu", en: "Pikachu Libre" } }]), ["pikachu"]);
  assert.deepEqual(duplicateNames([{ name: "Élise" }, { name: "Elise" }]), ["Elise", "Elise"]);
});

test("extend : les jumeaux ne sont plus tirés, les jours figés gardent leur réponse", () => {
  const s = { start: "2026-12-01", days: ["A", "B", "C"] };
  const { days } = extend(s, ids, "2026-12-01", ["C", "D", "E"]);
  assert.deepEqual(days.slice(0, 3), ["A", "B", "C"]);
  assert.ok(days.slice(4).every((id) => ["C", "D", "E"].includes(id)));
});

test("offScale : valeur sans chiffre dans une colonne triée, sauf Inconnu et exceptions", () => {
  const attrs = [{ key: "h", kind: "ordered" }, { key: "t", kind: "exact" }];
  const chars = [{ h: 170, t: "Eau" }, { h: "-" }, { h: { fr: "Inconnue", en: "Unknown" } }, { h: { fr: "2 · Chûnin", en: "Nukenin" } }];
  assert.deepEqual(offScale(attrs, chars), ["-", "Nukenin"]);
  assert.deepEqual(offScale(attrs, chars, ["-", "Nukenin"]), []);
});
