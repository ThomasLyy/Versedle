import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addDays,
  answerId,
  compare,
  formatBirthday,
  daysBetween,
  localize,
  localizeGame,
  normalize,
  dailyShuffle,
  isDay,
  isHolidays,
  isPlayable,
  playerStats,
  secondsUntilNextPuzzle,
  suggest,
  todayKey,
  twinIds,
  type Attribute,
  type Play,
} from "./game.ts";
import { pickLocale } from "./i18n.ts";

const num: Attribute = { key: "h", label: "Taille", kind: "ordered" };
const exact: Attribute = { key: "t", label: "Type", kind: "exact" };
const a = { name: "A", h: 2, t: "Feu" };

test("isHolidays : du 20 décembre au 2 janvier inclus", () => {
  assert.deepEqual(["2026-12-19", "2026-12-20", "2026-12-31", "2027-01-02", "2027-01-03", "2027-07-14"].map(isHolidays), [false, true, true, true, false, false]);
});

test("compare : partialWith, le type 1 proposé est le type 2 de la réponse", () => {
  const t1: Attribute = { key: "t1", label: "Type 1", kind: "exact", partialWith: "t2" };
  const t2: Attribute = { key: "t2", label: "Type 2", kind: "exact", partialWith: "t1" };
  const answer = { name: "A", t1: "Eau", t2: "Vol" };
  assert.equal(compare(t1, { name: "B", t1: "Vol", t2: "Aucun" }, answer), "partial");
  assert.equal(compare(t2, { name: "B", t1: "Plante", t2: "Eau" }, answer), "partial");
  assert.equal(compare(t1, { name: "B", t1: "Eau", t2: "Aucun" }, answer), "correct");
  assert.equal(compare(t2, { name: "B", t1: "Eau", t2: "Aucun" }, answer), "wrong");
  assert.equal(compare(t1, { name: "B", t1: "Feu", t2: "Aucun" }, answer), "wrong");
});

test("compare", () => {
  assert.equal(compare(num, { name: "B", h: 1, t: "Eau" }, a), "higher");
  assert.equal(compare(num, { name: "B", h: 3, t: "Eau" }, a), "lower");
  assert.equal(compare(num, a, a), "correct");
  assert.equal(compare(exact, { name: "B", h: 1, t: "Eau" }, a), "wrong");
  assert.equal(compare(exact, a, a), "correct");
  const date: Attribute = { key: "d", label: "Sortie", kind: "ordered" };
  assert.equal(compare(date, { name: "B", d: "2020-09" }, { name: "A", d: "2024-03" }), "higher");
  assert.equal(compare(date, { name: "B", d: "2025-01" }, { name: "A", d: "2024-12" }), "lower");
  // Anniversaire « MM-JJ » : comparé par mois puis par jour.
  assert.equal(compare(date, { name: "B", d: "03-09" }, { name: "A", d: "03-10" }), "higher");
  assert.equal(compare(date, { name: "B", d: "12-01" }, { name: "A", d: "02-29" }), "lower");
  const patch: Attribute = { key: "p", label: "Patch", kind: "ordered" };
  assert.equal(compare(patch, { name: "B", p: "2.9" }, { name: "A", p: "2.10" }), "higher");
  assert.equal(compare(patch, { name: "B", p: "5.8" }, { name: "A", p: "6.0 (Luna I)" }), "higher");
  assert.equal(compare(patch, { name: "B", p: "7.0" }, { name: "A", p: "6.7 (Luna VIII)" }), "lower");
  assert.equal(compare(patch, { name: "B", p: "6.1 (Luna II)" }, { name: "A", p: "6.0 (Luna I)" }), "lower");
});

test("formatBirthday", () => {
  assert.equal(formatBirthday("03-09", "fr"), "9 mars");
  assert.equal(formatBirthday("10-01", "fr"), "1er octobre");
  assert.equal(formatBirthday("02-29", "en"), "February 29");
  assert.equal(formatBirthday("2024-03", "fr"), "2024-03");
});

test("compare : listes (genre « les deux », factions multiples)", () => {
  const g: Attribute = { key: "g", label: "Genre", kind: "exact" };
  const both = { name: "Voyageur", g: ["Femme", "Homme"] };
  assert.equal(compare(g, both, { name: "A", g: "Femme" }), "partial");
  assert.equal(compare(g, { name: "A", g: "Femme" }, both), "partial");
  assert.equal(compare(g, both, { name: "B", g: ["Homme", "Femme"] }), "correct");
  assert.equal(compare(g, { name: "A", g: ["X"] }, both), "wrong");
});

test("localize / localizeGame", () => {
  assert.equal(localize({ fr: "Femme", en: "Female" }, "en"), "Female");
  assert.equal(localize(5, "fr"), 5);
  assert.deepEqual(localize(["a"], "en"), ["a"]);
  const game = localizeGame(
    {
      slug: "x",
      title: "X",
      categories: ["gacha"],
      accent: "#fff",
      featured: [],
      description: { fr: "Desc", en: "Desc EN" },
      attributes: [{ key: "g", label: { fr: "Genre", en: "Gender" }, kind: "exact" }],
      characters: [{ name: { fr: "Voyageur", en: "Traveler" }, g: { fr: ["Femme", "Homme"], en: ["Female", "Male"] } }],
      schedule: { start: "2026-12-01", days: ["Traveler"] },
    },
    "en",
  );
  assert.equal(game.description, "Desc EN");
  assert.equal(game.attributes[0].label, "Gender");
  assert.deepEqual(game.characters[0], { name: "Traveler", g: ["Female", "Male"], id: "Traveler" });
  // Le calendrier ne part jamais au client : sinon les réponses des jours à venir seraient lisibles.
  assert.equal("schedule" in game, false);
  assert.equal(game.start, "2026-12-01");
});

test("secondsUntilNextPuzzle : compte jusqu'à minuit heure de Paris", () => {
  assert.equal(secondsUntilNextPuzzle(new Date("2026-12-08T22:00:00Z")), 3600); // 23:00 à Paris (UTC+1)
  assert.equal(secondsUntilNextPuzzle(new Date("2026-12-08T23:00:00Z")), 0); // minuit pile : 00:00:00, pas 24:00:00
  assert.equal(secondsUntilNextPuzzle(new Date("2026-07-08T21:59:30Z")), 30); // 23:59:30 en été (UTC+2)
});

test("normalize : apostrophe typographique", () => {
  assert.equal(normalize("Noadkoko d’Alola"), normalize("noadkoko d'alola"));
});

test("pickLocale", () => {
  assert.equal(pickLocale("fr-FR,fr;q=0.9,en;q=0.8"), "fr");
  assert.equal(pickLocale("de-DE,en-US;q=0.7,fr;q=0.5"), "en");
  assert.equal(pickLocale("de-DE"), "en");
  assert.equal(pickLocale(null), "en");
});

test("compare : valeur inconnue d'un seul côté = case neutre, des deux côtés = juste", () => {
  const n: Attribute = { key: "n", label: "Natures", kind: "exact" };
  assert.equal(compare(n, { name: "A", id: "A", n: ["Inconnue"] }, { name: "B", id: "B", n: ["Inconnue"] }), "correct");
  assert.equal(compare(n, { name: "A", id: "A", n: "Inconnu" }, { name: "B", id: "B", n: "Unknown" }), "correct");
  assert.equal(compare(n, { name: "A", id: "A", n: ["Feu"] }, { name: "B", id: "B", n: "Unknown" }), "unknown");
  assert.equal(compare(num, { name: "A", id: "A", h: "Inconnue" }, { name: "B", id: "B", h: 3 }), "unknown");
  const rank: Attribute = { key: "r", label: "Rang", kind: "ordered" };
  assert.equal(compare(rank, { r: "Nukenin" }, { r: "3 · Jônin" }), "wrong"); // hors échelle : pas de flèche
  assert.equal(compare(rank, { r: "1 · Genin" }, { r: "3 · Jônin" }), "higher");
});

test("calendrier : dates et réponse du jour", () => {
  assert.equal(daysBetween("2026-12-30", "2027-01-02"), 3);
  assert.equal(daysBetween("2026-03-28", "2026-03-30"), 2); // passage à l'heure d'été
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  const s = { start: "2026-12-01", days: ["A", "B", "C"] };
  assert.equal(answerId(s, "2026-11-30"), undefined);
  assert.equal(answerId(s, "2026-12-02"), "B");
  assert.equal(answerId(s, "2026-12-04"), "A"); // reboucle au-delà
});

test("playerStats : série du jour même, joués après coup comptés à part", () => {
  const log: Record<string, Play> = {
    "2026-12-01": { guesses: ["X", "A"], won: true, late: false },
    "2026-12-02": { guesses: ["B"], won: true, late: true }, // rattrapé depuis l'historique : casse la série
    "2026-12-03": { guesses: ["C"], won: true, late: false },
    "2026-12-04": { guesses: ["X", "Y", "D"], won: true, late: false },
    "2026-12-05": { guesses: ["X"], won: false, late: false }, // aujourd'hui, pas encore trouvé
  };
  const st = playerStats("2026-12-01", "2026-12-05", (d) => log[d] ?? { guesses: [], won: false, late: false });
  // found : la collection, rattrapages compris, dans l'ordre des jours.
  assert.deepEqual(st, { played: 5, won: 4, streak: 2, best: 2, average: 7 / 4, found: ["A", "B", "C", "D"] });
});

test("playerStats : réponse révélée = jouée, pas trouvée, série cassée ; collection seulement si gardée", () => {
  const log: Record<string, Play> = {
    "2026-12-01": { guesses: ["A"], won: true, late: false },
    "2026-12-02": { guesses: ["X"], won: false, late: false, revealed: "B", kept: true },
    "2026-12-03": { guesses: [], won: false, late: true, revealed: "C", kept: false }, // passée, révélée sans essai
    "2026-12-04": { guesses: ["D"], won: true, late: false },
    "2026-12-05": { guesses: ["X"], won: false, late: false, revealed: "E" }, // aujourd'hui, révélée : casse la série
  };
  const st = playerStats("2026-12-01", "2026-12-05", (d) => log[d] ?? { guesses: [], won: false, late: false });
  assert.deepEqual(st, { played: 5, won: 2, streak: 0, best: 1, average: 1, found: ["A", "B", "D"] });
});

test("dailyShuffle : même ordre le même jour, autre ordre le lendemain, rien de perdu", () => {
  const list = Array.from({ length: 50 }, (_, i) => i);
  const a = dailyShuffle(list, "2026-12-09");
  assert.deepEqual(dailyShuffle(list, "2026-12-09"), a);
  assert.notDeepEqual(dailyShuffle(list, "2026-12-10"), a);
  assert.deepEqual([...a].sort((x, y) => x - y), list);
});

test("isDay : seulement de vraies dates AAAA-MM-JJ", () => {
  assert.equal(isDay("2026-12-05"), true);
  assert.equal(isDay("2024-02-29"), true);
  for (const s of ["2026-13-01", "2026-02-30", "2026-12-5", "2026-12-05x", "", "../../etc"]) assert.equal(isDay(s), false, s);
});

test("isPlayable : jours passés et du jour, demain seulement 5 min avant minuit", () => {
  const start = "2026-12-01";
  const at = (iso: string) => new Date(iso);
  assert.equal(isPlayable("2026-12-09", start, at("2026-12-09T12:00:00Z")), true);
  assert.equal(isPlayable("2026-12-01", start, at("2026-12-09T12:00:00Z")), true);
  assert.equal(isPlayable("2026-11-30", start, at("2026-12-09T12:00:00Z")), false); // avant le lancement
  assert.equal(isPlayable("2026-12-10", start, at("2026-12-09T22:50:00Z")), false); // 23:50 à Paris : trop tôt
  assert.equal(isPlayable("2026-12-10", start, at("2026-12-09T22:57:00Z")), true); // 23:57 : horloge du joueur en avance
  assert.equal(isPlayable("2026-12-11", start, at("2026-12-09T22:57:00Z")), false);
  assert.equal(isPlayable("../../etc", start, at("2026-12-09T12:00:00Z")), false);
});

test("todayKey suit l'heure de Paris", () => {
  assert.equal(todayKey(new Date("2026-12-08T22:59:00Z")), "2026-12-08");
  assert.equal(todayKey(new Date("2026-12-08T23:01:00Z")), "2026-12-09");
});

test("suggest : préfixe d'abord, puis contenu, limité", () => {
  const names = ["Salamèche", "Pikachu", "Raichu", "Pichu", "Pikachu Bis"];
  assert.deepEqual(suggest(names, "pi"), ["Pikachu", "Pichu", "Pikachu Bis"]);
  assert.deepEqual(suggest(names, "chu"), ["Pikachu", "Raichu", "Pichu", "Pikachu Bis"]);
  assert.deepEqual(suggest(names, "SALAME"), ["Salamèche"]);
  assert.deepEqual(suggest(names, "  "), []);
  assert.deepEqual(suggest(["Mewtwo", "Mew"], "mew"), ["Mew", "Mewtwo"]);
  assert.equal(suggest(Array.from({ length: 50 }, (_, i) => `A${i}`), "a").length, 10);
});

test("normalize", () => {
  assert.equal(normalize(" Pêchaminus "), "pechaminus");
  assert.equal(normalize("ÉLECTRIK"), "electrik");
  assert.deepEqual(["Grøh", "A.K.I.", "Chun-Li", "Młynar", "Phœbus", "Große"].map(normalize), ["groh", "aki", "chun li", "mlynar", "phoebus", "grosse"]);
});

test("twinIds : persos aux indices tous identiques", () => {
  const attrs: Attribute[] = [exact, num];
  const cs = [{ name: "A", t: "Feu", h: 2 }, { name: { fr: "Bé", en: "B" }, t: "Feu", h: 2 }, { name: "C", t: "Feu", h: 3 }];
  assert.deepEqual([...twinIds(attrs, cs)], ["A", "B"]);
  assert.equal(twinIds([exact, num], [cs[0], cs[2]]).size, 0);
});
