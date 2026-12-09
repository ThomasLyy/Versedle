// League of Legends : liste, noms FR/EN, classes, ressource et icônes depuis Data Dragon (Riot) ;
// région, postes, portée et date de sortie depuis Meraki Analytics ; genre déduit des pronoms du lore.
import { get, l, save } from "./lib.mjs";

const version = (await get("https://ddragon.leagueoflegends.com/api/versions.json"))[0];
const dd = (lang) => get(`https://ddragon.leagueoflegends.com/cdn/${version}/data/${lang}/champion.json`).then((r) => r.data);
const [fr, en] = await Promise.all([dd("fr_FR"), dd("en_US")]);
const meraki = await get("https://cdn.merakianalytics.com/riot/lol/resources/latest/en-US/champions.json");
const byKey = new Map(Object.values(meraki).map((c) => [String(c.id), c]));

const F = l("Femme", "Female");
const M = l("Homme", "Male");
const OTHER = l("Autre", "Other");
// Lore trop court ou ambigu pour les pronoms, ou créatures sans genre.
const GENDER = {
  "Cho'Gath": OTHER, Fiddlesticks: OTHER, "Kog'Maw": OTHER, Nocturne: OTHER, "Vel'Koz": OTHER,
  Kindred: l(["Femme", "Homme"], ["Female", "Male"]), // l'Agneau et le Loup
  Heimerdinger: M, Karthus: M, "Kha'Zix": M, "Nunu & Willump": M, Rakan: M, Ryze: M, Shen: M, Skarner: M,
  Taric: M, Wukong: M, Zac: M, Kalista: F, Naafiri: F, Poppy: F, Senna: F,
};
function gender(name, lore) {
  if (GENDER[name]) return GENDER[name];
  const f = lore.match(/\b(she|her|hers|herself)\b/gi)?.length ?? 0;
  const m = lore.match(/\b(he|him|his|himself)\b/gi)?.length ?? 0;
  // shortcut: compte de pronoms ; un écart faible est signalé plutôt que deviné.
  if (Math.min(f, m) * 2 >= Math.max(f, m) || f + m < 3) throw new Error(`Genre ambigu pour ${name} (${f} elle / ${m} il) : l'ajouter à GENDER`);
  return f > m ? F : M;
}

const REGION = {
  ionia: l("Ionia", "Ionia"), noxus: l("Noxus", "Noxus"), demacia: l("Demacia", "Demacia"), freljord: l("Freljord", "Freljord"),
  zaun: l("Zaun", "Zaun"), piltover: l("Piltover", "Piltover"), shurima: l("Shurima", "Shurima"), ixtal: l("Ixtal", "Ixtal"),
  bilgewater: l("Bilgewater", "Bilgewater"), "shadow-isles": l("Îles obscures", "Shadow Isles"), void: l("Néant", "Void"),
  "mount-targon": l("Mont Targon", "Mount Targon"), "bandle-city": l("Bandle", "Bandle City"), unaffiliated: l("Runeterra", "Runeterra"),
};
const POSITION = { TOP: "Top", JUNGLE: "Jungle", MIDDLE: "Mid", BOTTOM: "Bot", SUPPORT: "Support" };
const CLASS = { Fighter: "Combattant", Mage: "Mage", Assassin: "Assassin", Marksman: "Tireur", Tank: "Tank", Support: "Support" };
const RESOURCE = {
  MANA: "Mana", ENERGY: ["Énergie", "Energy"], NONE: ["Aucune", "None"], FURY: ["Fureur", "Fury"], HEALTH: ["PV", "Health"],
  RAGE: "Rage", FLOW: ["Flux", "Flow"], BLOOD_WELL: ["Puits de sang", "Blood Well"], FRENZY: ["Frénésie", "Frenzy"],
  COURAGE: "Courage", SHIELD: ["Bouclier", "Shield"], FEROCITY: ["Férocité", "Ferocity"], HEAT: ["Chaleur", "Heat"],
  GRIT: ["Cran", "Grit"], CRIMSON_RUSH: ["Ruée écarlate", "Crimson Rush"],
};
const both = (v) => (Array.isArray(v) ? l(v[0], v[1]) : v);

const skipped = [];
const characters = Object.entries(en).flatMap(([id, e]) => {
  const m = byKey.get(e.key);
  if (!m) return skipped.push(e.name), []; // champion trop récent pour Meraki
  const unknown = [m.faction in REGION || m.faction, m.resource in RESOURCE || m.resource].filter((x) => x !== true);
  if (unknown.length) throw new Error(`${e.name} : valeur inconnue ${unknown.join(", ")}`);
  return [{
    name: l(fr[id].name, e.name),
    gender: gender(e.name, m.lore),
    positions: m.positions.map((p) => POSITION[p]),
    class: l(e.tags.map((t) => CLASS[t]), e.tags),
    range: m.attackType === "MELEE" ? l("Mêlée", "Melee") : l("Distance", "Ranged"),
    resource: both(RESOURCE[m.resource]),
    region: REGION[m.faction],
    release: Number(m.releaseDate.slice(0, 4)),
    image: `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${e.image.full}`,
  }];
});

if (skipped.length) console.warn(`Absents de Meraki, ignorés pour l'instant : ${skipped.join(", ")}`);
await save("lol", characters);
