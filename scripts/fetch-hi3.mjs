// Honkai Impact 3rd : battlesuits depuis le module Lua « Module:Battlesuit/data » du wiki Fandom
// (les infobox des pages récentes sont vides, le module est la source qu'elles affichent).
// Portraits (Fandom refuse ses images aux scripts) : icône du wiki officiel miHoYo, dont chaque page Fandom donne l'id.
import { get, l, mediawiki, pool, save } from "./lib.mjs";

const API = "https://honkaiimpact3.fandom.com/api.php";
const WEAPONS = {
  Pistols: l("Pistolets", "Pistols"), Katanas: "Katanas", Cannons: l("Canons", "Cannons"), Crosses: l("Croix", "Crosses"),
  Greatswords: l("Épées lourdes", "Greatswords"), Gauntlets: l("Gantelets", "Gauntlets"), Scythes: l("Faux", "Scythes"),
  Lances: "Lances", Bows: l("Arcs", "Bows"), Chakrams: "Chakrams", Javelins: l("Javelots", "Javelins"),
  "Chained Blades": l("Lames enchaînées", "Chained Blades"), "Drive Cores": l("Noyaux moteurs", "Drive Cores"),
  "Rapid-Shot Crossbows": l("Arbalètes rapides", "Rapid-Shot Crossbows"), "Rocket Hammers": l("Marteaux-fusées", "Rocket Hammers"),
  "Trick Staves": l("Bâtons", "Trick Staves"),
};
const DAMAGE = { Physical: l("Physique", "Physical"), Fire: l("Feu", "Fire"), Ice: l("Glace", "Ice"), Lightning: l("Foudre", "Lightning") };

const r = await get(`${API}?format=json&formatversion=2&action=query&prop=revisions&rvprop=content&rvslots=main&titles=Module:Battlesuit/data`);
// Sans les commentaires : celui d'en-tête documente le format avec une fausse entrée « Name ».
const lua = r.query.pages[0].revisions[0].slots.main.content.replace(/--\[\[[\s\S]*?\]\]/g, "");

// shortcut: lecture par regex du tableau Lua (entrées `["Nom"] = { clé = "valeur", … }`), suffit tant que le format du module ne change pas.
const suits = [...lua.matchAll(/\["((?:[^"\\]|\\.)+)"\]\s*=\s*\{([\s\S]*?)\n\t\}/g)].map(([, name, body]) => ({
  name: name.replace(/\\"/g, '"'),
  ...Object.fromEntries([...body.matchAll(/(\w+)\s*=\s*"((?:[^"\\]|\\.)*)"/g)].map(([, k, v]) => [k, v])),
}));

const characters = suits.map((s) => ({
  name: s.name,
  valkyrie: s.character,
  type: s.game_type,
  rank: s.base_rank,
  weapon: WEAPONS[s.weapon] ?? s.weapon,
  damage: DAMAGE[s.dmg_type] ?? s.dmg_type,
  version: s.version_all,
  augment: s.augment && s.augment !== "no" ? l("Oui", "Yes") : l("Non", "No"),
}));

const pages = await mediawiki(API).wikitexts(characters.map((c) => c.name));
await pool(characters, 8, async (c) => {
  const id = pages.get(c.name)?.match(/mihoyo\.com\/bh3\/wiki\/content\/(\d+)/)?.[1];
  if (!id) return;
  const info = await get(`https://api-static.mihoyo.com/common/blackboard/bh3_wiki/v1/content/info?app_sn=bh3_wiki&content_id=${id}`);
  c.image = info.data?.content?.icon || undefined;
});

await save("hi3", characters);
