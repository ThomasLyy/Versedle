// League of Legends : liste, noms FR/EN et icônes depuis Data Dragon (Riot) ;
// région, postes, portée et date de sortie depuis Meraki Analytics ; genre déduit des pronoms du lore ; espèce à la main.
// Mêmes indices que loldle : genre, postes, espèce, ressource, portée, région, année de sortie.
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
// Meraki ne donne qu'une région ; comme loldle, on ajoute à la main celles où le lore ancre aussi le champion.
const EXTRA_REGIONS = {
  Heimerdinger: ["bandle-city"], Corki: ["piltover"], Ziggs: ["bandle-city"], Kennen: ["bandle-city"], Poppy: ["bandle-city"], Vex: ["bandle-city"],
  Gnar: ["bandle-city"], Vi: ["zaun"], Seraphine: ["zaun"], Viktor: ["piltover"], Mel: ["piltover"], Samira: ["shurima"], Cassiopeia: ["shurima"],
  "Kai'Sa": ["shurima"], Malzahar: ["shurima"], Kassadin: ["shurima"], Riven: ["ionia"], Sylas: ["freljord"], Mordekaiser: ["shadow-isles"],
  Kayn: ["noxus"], Udyr: ["ionia"],
};
function regions(name, faction) {
  const list = [...new Set([faction, ...(EXTRA_REGIONS[name] ?? [])])].map((r) => REGION[r]);
  if (list.includes(undefined)) throw new Error(`Région inconnue pour ${name}`);
  return l(list.map((r) => r.fr ?? r), list.map((r) => r.en ?? r));
}
const POSITION = { TOP: "Top", JUNGLE: "Jungle", MIDDLE: "Mid", BOTTOM: "Bot", SUPPORT: "Support" };
const RESOURCE = {
  MANA: "Mana", ENERGY: ["Énergie", "Energy"], NONE: ["Aucune", "None"], FURY: ["Fureur", "Fury"], HEALTH: ["PV", "Health"],
  RAGE: "Rage", FLOW: ["Flux", "Flow"], BLOOD_WELL: ["Puits de sang", "Blood Well"], FRENZY: ["Frénésie", "Frenzy"],
  COURAGE: "Courage", SHIELD: ["Bouclier", "Shield"], FEROCITY: ["Férocité", "Ferocity"], HEAT: ["Chaleur", "Heat"],
  GRIT: ["Cran", "Grit"], CRIMSON_RUSH: ["Ruée écarlate", "Crimson Rush"],
};

// Espèce, comme loldle (données écrites à la main : Riot ne la publie pas). Plusieurs valeurs = indice partiel possible.
const S = {
  human: ["Humain", "Human"], yordle: ["Yordle", "Yordle"], vastaya: ["Vastaya", "Vastaya"], darkin: ["Darkin", "Darkin"],
  void: ["Créature du Néant", "Void-Being"], spirit: ["Esprit", "Spirit"], undead: ["Mort-vivant", "Undead"], golem: ["Golem", "Golem"],
  minotaur: ["Minotaure", "Minotaur"], celestial: ["Céleste", "Celestial"], god: ["Dieu", "God"], demon: ["Démon", "Demon"],
  dragon: ["Dragon", "Dragon"], troll: ["Troll", "Troll"], cyborg: ["Cyborg", "Cyborg"], ascended: ["Transfiguré", "Ascended"],
  chem: ["Altéré chimiquement", "Chemically altered"], magic: ["Altéré par la magie", "Magically altered"],
  brackern: ["Brackern", "Brackern"], creature: ["Créature", "Creature"],
};
const SPECIES = {
  Aatrox: "darkin", Ahri: "vastaya", Akali: "human", Akshan: "human", Alistar: "minotaur", Ambessa: "human", Amumu: ["yordle", "undead"],
  Anivia: "spirit", Annie: "human", Aphelios: "human", Ashe: "human", "Aurelion Sol": "celestial", Aurora: "vastaya", Azir: "ascended",
  Bard: "celestial", "Bel'Veth": "void", Blitzcrank: "golem", Brand: "human", Braum: "human", Briar: "magic", Caitlyn: "human",
  Camille: "cyborg", Cassiopeia: "magic", "Cho'Gath": "void", Corki: "yordle", Darius: "human", Diana: "human", "Dr. Mundo": "chem",
  Draven: "human", Ekko: "human", Elise: "human", Evelynn: "demon", Ezreal: "human", Fiddlesticks: "demon", Fiora: "human", Fizz: "yordle",
  Galio: "golem", Gangplank: "human", Garen: "human", Gnar: "yordle", Gragas: "human", Graves: "human", Gwen: "magic", Hecarim: "undead",
  Heimerdinger: "yordle", Hwei: "human", Illaoi: "human", Irelia: "human", Ivern: "magic", Janna: "spirit", "Jarvan IV": "human",
  Jax: "human", Jayce: "human", Jhin: "human", Jinx: "human", "Kai'Sa": "human", Kalista: "undead", Karma: "human", Karthus: "undead",
  Kassadin: "human", Katarina: "human", Kayle: ["human", "celestial"], Kayn: ["human", "darkin"], Kennen: "yordle", "Kha'Zix": "void",
  Kindred: "god", Kled: "yordle", "Kog'Maw": "void", "K'Sante": "human", LeBlanc: "human", "Lee Sin": "human", Leona: "human",
  Lillia: "spirit", Lissandra: "human", Lucian: "human", Lulu: "yordle", Lux: "human", Malphite: "golem", Malzahar: "human",
  Maokai: "spirit", "Master Yi": "human", Mel: "human", Milio: "human", "Miss Fortune": "human", Mordekaiser: "undead",
  Morgana: ["human", "celestial"], Naafiri: "darkin", Nami: "vastaya", Nasus: "ascended", Nautilus: "magic", Neeko: "vastaya", Nidalee: "human",
  Nilah: "human", Nocturne: "demon", "Nunu & Willump": ["human", "creature"], Olaf: "human", Orianna: "golem", Ornn: "god",
  Pantheon: "human", Poppy: "yordle", Pyke: "undead", Qiyana: "human", Quinn: "human", Rakan: "vastaya", Rammus: "creature",
  "Rek'Sai": "void", Rell: "magic", "Renata Glasc": "human", Renekton: "ascended", Rengar: "vastaya", Riven: "human", Rumble: "yordle",
  Ryze: "human", Samira: "human", Sejuani: "human", Senna: "human", Seraphine: "human", Sett: ["human", "vastaya"], Shaco: "magic",
  Shen: "human", Shyvana: ["human", "dragon"], Singed: "human", Sion: "undead", Sivir: "human", Skarner: "brackern", Smolder: "dragon",
  Sona: "human", Soraka: "celestial", Swain: "human", Sylas: "human", Syndra: "human", "Tahm Kench": "demon", Taliyah: "human",
  Talon: "human", Taric: "human", Teemo: "yordle", Thresh: "undead", Tristana: "yordle", Trundle: "troll", Tryndamere: "human",
  "Twisted Fate": "human", Twitch: "creature", Udyr: "human", Urgot: "cyborg", Varus: "darkin", Vayne: "human", Veigar: "yordle",
  "Vel'Koz": "void", Vex: "yordle", Vi: "human", Viego: "undead", Viktor: "cyborg", Vladimir: "human", Volibear: "god", Warwick: "chem",
  Wukong: "vastaya", Xayah: "vastaya", Xerath: "ascended", "Xin Zhao": "human", Yasuo: "human", Yone: "human", Yorick: "human",
  Yunara: "human", Yuumi: "creature", Zac: "chem", Zed: "human", Zeri: "human", Ziggs: "yordle", Zilean: "human", Zoe: "celestial",
  Zyra: "spirit",
};
function species(name) {
  const keys = [SPECIES[name]].flat();
  if (!SPECIES[name]) throw new Error(`Espèce manquante pour ${name} : l'ajouter à SPECIES`);
  return l(keys.map((k) => S[k][0]), keys.map((k) => S[k][1]));
}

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
    species: species(e.name),
    range: m.attackType === "MELEE" ? l("Mêlée", "Melee") : l("Distance", "Ranged"),
    resource: both(RESOURCE[m.resource]),
    region: regions(e.name, m.faction),
    release: Number(m.releaseDate.slice(0, 4)),
    image: `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${e.image.full}`,
  }];
});

if (skipped.length) console.warn(`Absents de Meraki, ignorés pour l'instant : ${skipped.join(", ")}`);
await save("lol", characters);
