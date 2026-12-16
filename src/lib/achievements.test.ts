import { test } from "node:test";
import assert from "node:assert/strict";
import { achievements, newlyUnlocked, parseSeen, type AchievementId, type UniverseLog } from "./achievements.ts";
import { addDays, type Play } from "./game.ts";

const EMPTY: Play = { guesses: [], won: false, late: false };
const log = (record: Record<string, Play>) => (d: string) => record[d] ?? EMPTY;
const get = (list: ReturnType<typeof achievements>, id: AchievementId) => list.find((a) => a.id === id)!;
const won = (guesses: string[], late = false): Play => ({ guesses, won: true, late });
const uni = (slug: string, record: Record<string, Play>, total = 100, start = "2026-12-01"): UniverseLog => ({
  slug,
  start,
  total,
  load: log(record),
});
/** n jours d'affilée à partir du 1er décembre, chacun gagné le jour même avec l'id du jour. */
const days = (n: number, make: (i: number) => Play = (i) => won([`c${i}`])) =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [addDays("2026-12-01", i), make(i)]));

test("achievements : victoires, 1 essai, ≤ 2 essais, retards compris", () => {
  const list = achievements(
    [
      uni("a", {
        "2026-12-01": won(["A"]),
        "2026-12-02": won(["X", "B"], true),
        "2026-12-03": { guesses: ["X"], won: false, late: false, revealed: "C", kept: true },
      }),
    ],
    "2026-12-03",
  );
  assert.deepEqual(get(list, "win-1"), { id: "win-1", progress: 1, goal: 1, unlocked: true });
  assert.equal(get(list, "win-10").progress, 2);
  assert.equal(get(list, "one-shot").unlocked, true);
  assert.equal(get(list, "two-or-less-10").progress, 2);
  assert.equal(get(list, "archive-win").unlocked, true);
});

test("achievements : révélé gardé = collection, pas victoire", () => {
  const list = achievements(
    [uni("a", { "2026-12-01": { guesses: [], won: false, late: false, revealed: "A", kept: true } }, 4)],
    "2026-12-01",
  );
  assert.equal(get(list, "win-1").unlocked, false);
  assert.equal(get(list, "one-shot").unlocked, false);
  assert.equal(get(list, "collection-25").unlocked, true);
  assert.equal(get(list, "collection-50").progress, 25);
});

test("achievements : série = meilleur univers, retard la casse", () => {
  const b = days(6, (i) => won([`c${i}`], i === 3));
  const list = achievements([uni("a", days(7)), uni("b", b)], "2026-12-07");
  assert.equal(get(list, "streak-7").unlocked, true);
  assert.equal(get(list, "streak-30").progress, 7);
});

test("achievements : 5 univers le même jour, pas en retard", () => {
  const five = (lateOne: boolean) =>
    ["a", "b", "c", "d", "e"].map((s, i) => uni(s, { "2026-12-04": won(["A"], lateOne && i === 0) }));
  assert.equal(get(achievements(five(true), "2026-12-05"), "same-day-5").progress, 4);
  assert.equal(get(achievements(five(false), "2026-12-05"), "same-day-5").unlocked, true);
});

test("achievements : univers joués", () => {
  const list = achievements(
    [
      uni("a", { "2026-12-01": won(["A"]) }),
      uni("b", { "2026-12-01": { guesses: ["X"], won: false, late: false } }),
      uni("c", { "2026-12-02": won(["A"], true) }),
    ],
    "2026-12-02",
  );
  assert.equal(get(list, "universes-5").progress, 3);
  assert.deepEqual(get(list, "universes-all"), { id: "universes-all", progress: 3, goal: 3, unlocked: true });
});

test("achievements : univers pas encore lancé", () => {
  const list = achievements([uni("a", {}, 10, "2026-12-02")], "2026-12-01");
  for (const a of list) assert.equal(a.progress, 0, a.id);
  assert.equal(get(list, "universes-all").goal, 1);
});

test("achievements : progress plafonné", () => {
  const list = achievements([uni("a", days(12))], "2026-12-12");
  assert.deepEqual(get(list, "win-10"), { id: "win-10", progress: 10, goal: 10, unlocked: true });
});

test("achievements : collection compte les ids distincts", () => {
  const list = achievements([uni("a", { "2026-12-01": won(["A"]), "2026-12-02": won(["A"], true) }, 4)], "2026-12-02");
  assert.equal(get(list, "collection-25").progress, 25);
  assert.equal(get(list, "collection-50").unlocked, false);
});

test("parseSeen : absent ou illisible → null, ids inconnus ignorés", () => {
  assert.equal(parseSeen(null), null);
  assert.equal(parseSeen("{"), null);
  assert.equal(parseSeen('{"a":1}'), null);
  assert.deepEqual(parseSeen('["win-1","zzz"]'), new Set(["win-1"]));
});

test("newlyUnlocked : rien au premier passage, sinon les débloqués pas encore vus", () => {
  const list = achievements([uni("a", { "2026-12-01": won(["A"]) })], "2026-12-01");
  assert.deepEqual(newlyUnlocked(list, null), []);
  assert.deepEqual(newlyUnlocked(list, new Set<AchievementId>(["win-1"])), ["one-shot", "universes-all"]);
});

test("succès du versus : partie finie, première victoire, 10 victoires", () => {
  const pick = (versus: { code: string; won: boolean }[]) =>
    Object.fromEntries(achievements([], "2026-12-16", versus).filter((a) => a.id.startsWith("versus")).map((a) => [a.id, a.unlocked]));
  assert.deepEqual(pick([]), { "versus-1": false, "versus-win-1": false, "versus-win-10": false });
  assert.deepEqual(pick([{ code: "AAAAAAAA", won: false }]), { "versus-1": true, "versus-win-1": false, "versus-win-10": false });
  const ten = Array.from({ length: 10 }, (_, i) => ({ code: `AAAAAAA${"23456789AB"[i]}`, won: true }));
  assert.deepEqual(pick(ten), { "versus-1": true, "versus-win-1": true, "versus-win-10": true });
  // Un même salon compté une fois.
  assert.equal(achievements([], "2026-12-16", [ten[0], ten[0]]).find((a) => a.id === "versus-win-1")!.progress, 1);
});
