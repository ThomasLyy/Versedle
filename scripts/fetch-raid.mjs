// Raid: Shadow Legends : champions depuis le wiki Fandom. Rareté d'après les catégories (fiables),
// faction, rôle et affinité d'après l'infobox (« Raid SL 1 » ou « Raid SL 3 », espaces ou soulignés).
// shortcut: le wiki ne recense qu'environ 700 champions sur 900+, compléter si une meilleure source apparaît.
// Portraits (Fandom refuse ses images aux scripts) : avatars du paquet raid-data, sinon bannière HellHades recadrée sur le perso.
import { normalize } from "../src/lib/game.ts";
import { get, infobox, l, mediawiki, plain, save } from "./lib.mjs";

const wiki = mediawiki("https://raid-shadow-legends.fandom.com/api.php");
const RARITIES = {
  Common: l("Commun", "Common"), Uncommon: l("Peu commun", "Uncommon"), Rare: "Rare", Epic: l("Épique", "Epic"),
  Legendary: l("Légendaire", "Legendary"), Mythical: l("Mythique", "Mythical"),
};
const AFFINITIES = { Magic: l("Magie", "Magic"), Force: "Force", Spirit: l("Esprit", "Spirit"), Void: l("Néant", "Void") };
const ROLES = { Attack: l("Attaque", "Attack"), Defense: l("Défense", "Defense"), HP: l("PV", "HP"), Support: l("Soutien", "Support") };
// Les quatre alliances regroupent les factions par quatre (trois pour l'Union Nyresan).
const ALLIANCES = {
  "Telerian League": ["Banner Lords", "High Elves", "The Sacred Order", "Barbarians"],
  "Gaellen Pact": ["Ogryn Tribes", "Lizardmen", "Skinwalkers", "Orcs"],
  "The Corrupted": ["Demonspawn", "Undead Hordes", "Dark Elves", "Knights Revenant"],
  "Nyresan Union": ["Dwarves", "Shadowkin", "Sylvan Watchers"],
};
const allianceOf = (faction) => Object.keys(ALLIANCES).find((a) => ALLIANCES[a].includes(faction));

const rarityOf = new Map();
for (const r of Object.keys(RARITIES)) for (const t of await wiki.category(`${r}_Champion`)) rarityOf.set(t, r);
const titles = [...rarityOf.keys()];
const texts = await wiki.wikitexts(titles);

// Comparaison de noms sans ponctuation : « Achak the Wendarin » = « Achak_the_Wendarin ».
const key = (name) => normalize(name).replace(/[^a-z0-9]/g, "");
const RAID_DATA = "https://unpkg.com/raid-data";
const walk = (n) => (n.files ? n.files.flatMap(walk) : [n.path]);
const avatars = new Map(
  walk(await get(`${RAID_DATA}/?meta`))
    .filter((p) => p.startsWith("/images/avatar/"))
    .map((p) => [key(p.slice(15, -4)), `${RAID_DATA}${p}`]),
);
const splashes = new Map();
for (let page = 1, pages = 1; page <= pages; page++) {
  const url = `https://hellhades.com/wp-json/wp/v2/champions?per_page=100&page=${page}&_fields=title,yoast_head_json.og_image`;
  const res = await fetch(url);
  pages = Number(res.headers.get("x-wp-totalpages"));
  for (const c of await res.json()) {
    const image = c.yoast_head_json?.og_image?.[0]?.url;
    if (image) splashes.set(key(c.title.rendered.replace(/&#8217;/g, "'")), image);
  }
}
const portrait = (name) => avatars.get(key(name)) ?? splashes.get(key(name));

const skipped = [];
const characters = titles.flatMap((title) => {
  const b = infobox(texts.get(title), "Raid[ _]SL[ _]\\d");
  const faction = plain(b?.faction);
  if (!allianceOf(faction)) {
    skipped.push(title); // pages de catégorie (« Common Champions ») ou fiche vide
    return [];
  }
  return [{
    name: title,
    faction,
    alliance: allianceOf(faction),
    affinity: AFFINITIES[plain(b.element)] ?? l("Inconnue", "Unknown"),
    role: ROLES[plain(b.role)] ?? l("Inconnu", "Unknown"),
    rarity: RARITIES[rarityOf.get(title)],
    image: portrait(title),
  }];
});

console.log(`Ignorés (sans faction lisible) : ${skipped.join(", ")}`);
// Les bannières HellHades (1920×1080) sont recadrées sur la zone la plus marquante, le perso en général.
await save("raid", characters, { resize: { fit: "cover", position: "attention" } });
