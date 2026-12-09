import assert from "node:assert/strict";
import test from "node:test";
import { field, infobox, isoDate, plain } from "./lib.mjs";

test("infobox : modèles et liens imbriqués, champs sur une ou plusieurs lignes", () => {
  const text = "intro {{Other|x=1}}\n{{Raid_SL_3|title1 = {{PAGENAME}}|faction ={{Iconlink|Dark Elves}} |rarity={{Iconlink|Rare}}\n| squad = [[Counters|Counter squad]]\n| empty =\n}} suite {{Raid_SL_3|rarity=Epic}}";
  assert.deepEqual(infobox(text, "Raid_SL_3"), {
    title1: "{{PAGENAME}}",
    faction: "{{Iconlink|Dark Elves}}",
    rarity: "{{Iconlink|Rare}}",
    squad: "[[Counters|Counter squad]]",
    empty: "",
  });
  assert.equal(infobox(text, "Absent"), undefined);
  assert.equal(plain("{{Iconlink|Dark Elves}}"), "Dark Elves");
  assert.equal(plain("[[Counters|Counter squad]], [[Elysion]]<ref>source</ref>"), "Counter squad, Elysion");
});

// Les trois formats qui ont déjà cassé les scripts de données.
test("field : lit un champ d'infobox, espaces et variantes de nom compris", () => {
  const text = "{{Character\n| name = Furina\n|releaseDate = 2023-11-08\n| release_date = April 23, 2025\n}}";
  assert.equal(field(text, "name"), "Furina");
  assert.equal(field(text, "releaseDate"), "2023-11-08");
  assert.equal(field(text, "release_date"), "April 23, 2025");
  assert.equal(field(text, "faction"), undefined);
});

test("isoDate : ISO ou date anglaise en toutes lettres", () => {
  assert.equal(isoDate("2024-07-04T10:00:00+08:00"), "2024-07-04");
  assert.equal(isoDate("April 23, 2025"), "2025-04-23");
  assert.equal(isoDate("bientôt"), undefined);
  assert.equal(isoDate(undefined), undefined);
});
