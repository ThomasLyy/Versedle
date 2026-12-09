// Genshin Impact : fiches depuis Project Amber (gi.yatta.moe, FR + EN), patch de sortie depuis le wiki Fandom.
import { fandom, get, l, pool, save } from "./lib.mjs";

const REGIONS = {
  MONDSTADT: "Mondstadt", LIYUE: "Liyue", INAZUMA: "Inazuma", SUMERU: "Sumeru",
  FONTAINE: "Fontaine", NATLAN: "Natlan", NODKRAI: "Nod-Krai", NODKRAI_ZIBAI: "Nod-Krai",
  SNEZHNAYA: "Snezhnaya", SNEZHNAYA_STAR: "Snezhnaya", FATUI: "Snezhnaya",
};
const OTHER = l("Autre", "Other"); // Aloy, Skirk, Nicole, Voyageur…
const FEMALE = l("Femme", "Female");
const MALE = l("Homme", "Male");
const SIZE = { S: l("Petit", "Short"), M: l("Moyen", "Medium"), L: l("Grand", "Tall") };
const BODY = {
  LOLI: [FEMALE, SIZE.S], GIRL: [FEMALE, SIZE.M], LADY: [FEMALE, SIZE.L],
  BOY: [MALE, SIZE.M], MALE: [MALE, SIZE.L],
};
const ELEMENTS = {
  Fire: ["Pyro", "Pyro"], Water: ["Hydro", "Hydro"], Wind: ["Anémo", "Anemo"], Electric: ["Électro", "Electro"],
  Grass: ["Dendro", "Dendro"], Ice: ["Cryo", "Cryo"], Rock: ["Géo", "Geo"],
};

const [fr, en] = await Promise.all(["fr", "en"].map((lang) => get(`https://gi.yatta.moe/api/v2/${lang}/avatar`).then((r) => r.data)));
const now = Date.now() / 1000;

const entries = Object.entries(fr.items)
  .filter(([, c]) => c.release <= now && c.element) // Manekin·a : sans élément
  // Voyageur : une entrée par élément (variantes « 10000005-anemo »), genre « les deux ».
  .filter(([id]) => !id.startsWith("10000007"))
  .sort(([, a], [, b]) => a.release - b.release);

// Patch : date de sortie du wiki (page anglaise du perso, « Traveler (Hydro) » pour le Voyageur).
const wiki = fandom("genshin-impact");
const { labels, patchOf } = await wiki.versions();
const enName = ([id, c]) => (c.region === "MAINACTOR" ? `Traveler (${ELEMENTS[c.element][1]})` : en.items[id].name);
const releases = await pool(entries, 4, (entry) => wiki.releaseDate(enName(entry)));

const characters = entries
  .map(([id, c], i) => {
    const e = en.items[id];
    const [elFr, elEn] = ELEMENTS[c.element];
    const traveler = c.region === "MAINACTOR";
    const patch = releases[i] && patchOf(releases[i]);
    if (!patch) throw new Error(`Patch introuvable pour ${enName([id, c])} (date wiki : ${releases[i]})`);
    return {
      name: traveler ? l(`Voyageur (${elFr})`, `Traveler (${elEn})`) : l(c.name, e.name),
      element: l(elFr, elEn),
      weapon: l(fr.types[c.weaponType], en.types[c.weaponType]),
      region: REGIONS[c.region] ?? OTHER,
      rarity: c.rank,
      gender: traveler ? l(["Femme", "Homme"], ["Female", "Male"]) : BODY[c.bodyType][0],
      body: BODY[c.bodyType][1], // Aether et Lumine : tous deux « Moyen »
      patch,
      image: `https://gi.yatta.moe/assets/UI/${c.icon}.png`,
    };
  });

console.log(`Patchs : ${labels.join(" | ")}`);
await save("genshin", characters);
