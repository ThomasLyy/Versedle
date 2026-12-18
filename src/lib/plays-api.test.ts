import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEntries, parseVersus, MAX_ENTRIES, MAX_VERSUS } from "./plays-api.ts";

const slugs = new Set(["pokemon", "naruto"]);
const ok = { slug: "pokemon", day: "2026-12-10", play: { guesses: ["a"], won: true, late: false } };

test("parseEntries : corps valide", () => {
  assert.deepEqual(parseEntries({ entries: [ok] }, "2026-12-16", slugs), [ok]);
  assert.deepEqual(parseEntries({ entries: [] }, "2026-12-16", slugs), []);
});

test("parseEntries : refuse tout corps douteux", () => {
  const bad = [
    {},
    null,
    { entries: "x" },
    { entries: Array(MAX_ENTRIES + 1).fill(ok) },
    { entries: [{ ...ok, slug: 1 }] },
    { entries: [{ ...ok, day: "2026-02-30" }] },
    { entries: [{ ...ok, play: { guesses: "a" } }] },
    { entries: [{ ...ok, play: { guesses: Array(501).fill("a"), won: false, late: false } }] },
    { entries: [{ ...ok, play: { guesses: ["x".repeat(201)], won: false, late: false } }] },
  ];
  for (const body of bad) assert.equal(parseEntries(body, "2026-12-16", slugs), null, JSON.stringify(body)?.slice(0, 80));
});

test("parseEntries : univers inconnu (masqué depuis) ou jour à venir ignorés, sans bloquer le reste", () => {
  const skipped = [{ ...ok, slug: "zzz" }, { ...ok, slug: "__proto__" }, { ...ok, day: "2026-12-17" }];
  assert.deepEqual(parseEntries({ entries: [...skipped, ok] }, "2026-12-16", slugs), [ok]);
});

test("parseVersus : résultats valides, absents, ou douteux", () => {
  assert.deepEqual(parseVersus({}), []);
  assert.deepEqual(parseVersus({ versus: [{ code: "ABCDEFGH", won: true }] }), [{ code: "ABCDEFGH", won: true }]);
  for (const versus of [
    "x",
    [{ code: "abcdefgh", won: true }],
    [{ code: "ABCDEFG0", won: true }],
    [{ code: "ABCDEFGH", won: "yes" }],
    [null],
    Array(MAX_VERSUS + 1).fill({ code: "ABCDEFGH", won: true }),
  ]) {
    assert.equal(parseVersus({ versus }), null, JSON.stringify(versus)?.slice(0, 60));
  }
});
