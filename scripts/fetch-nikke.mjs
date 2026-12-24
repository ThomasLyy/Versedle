// Goddess of Victory: Nikke : Nikkes jouables depuis le wiki Fandom international (infobox « Playable Character »).
// Rareté laissée de côté : presque toutes sont SSR, l'indice n'apprendrait rien.
// Portraits (Fandom refuse ses images aux scripts) : sprites de Nikke-db, via la table nom → code de sa nouvelle version (« Rapi » → c010).
import { normalize } from "../src/lib/game.ts";
import { get, infobox, isoDate, l, mediawiki, plain, save } from "./lib.mjs";

const NIKKE_DB = "https://raw.githubusercontent.com/Nikke-db/Nikke-db.github.io/main";
const key = (name) => normalize(name).replace(/[^a-z0-9]/g, "");
const TABLE = "https://raw.githubusercontent.com/Nikke-db/nikke-db-vue/main/src/utils/json/l2d.json";
const codes = new Map((await get(TABLE)).filter((c) => /^c\d+$/.test(c.id)).map((c) => [key(c.name), c.id]).reverse()); // doublon : le premier gagne
// Invitées que Nikke-db nomme autrement que le wiki.
const CODE = {
  "Ada Wong": "c840", "Jill Valentine": "c841", "Claire Redfield": "c842", "Asuka Shikinami Langley": "c830", "Sakura Suzuhara": "c836",
  "Mari Makinami Illustrious": "c832", "Misato Katsuragi": "c833", "Rei Ayanami (Tentative Name)": "c834", "Asuka Shikinami Langley: WILLE": "c835",
  "Chisato Nishikigi": "c860", "Takina Inoue": "c861", "Queen (Makoto Niijima)": "c870", "Yukiko Amagi": "c871",
};
const sprite = (name) => {
  const code = CODE[name] ?? codes.get(key(name));
  return code && `${NIKKE_DB}/images/sprite/si_${code}_00_s.png`;
};

const wiki = mediawiki("https://nikke-goddess-of-victory-international.fandom.com/api.php");
const CLASSES = { attacker: l("Attaquante", "Attacker"), defender: l("Défenseuse", "Defender"), supporter: l("Soutien", "Supporter") };
const CODES = {
  fire: l("Feu", "Fire"), water: l("Eau", "Water"), wind: l("Vent", "Wind"), electric: l("Électrique", "Electric"), iron: l("Fer", "Iron"),
};
const BURSTS = { 1: "I", 2: "II", 3: "III", all: l("Tous", "All") };
const WEAPONS = {
  ar: l("Fusil d'assaut", "Assault Rifle"), smg: l("Mitraillette", "SMG"), sg: l("Fusil à pompe", "Shotgun"),
  sr: l("Fusil de précision", "Sniper Rifle"), rl: l("Lance-roquettes", "Rocket Launcher"), mg: l("Mitrailleuse", "Machine Gun"),
};
const UNKNOWN = l("Inconnu", "Unknown");

const titles = await wiki.category("Playable_characters");
const texts = await wiki.wikitexts(titles);

const missing = [];
const characters = titles.map((title) => {
  const b = infobox(texts.get(title), "Playable Character");
  const pick = (k) => plain(b[k])?.toLowerCase();
  const c = {
    name: title,
    class: CLASSES[pick("class")],
    code: CODES[pick("code")],
    burst: BURSTS[pick("burst")],
    weapon: WEAPONS[pick("weapontype")],
    // « tetra os » : variante d'Overspec, même fabricant.
    manufacturer: pick("manufacturer") ? plain(b.manufacturer).replace(/\s+os$/i, "").replace(/^./, (s) => s.toUpperCase()) : UNKNOWN,
    squad: plain(b.squad) || UNKNOWN,
    release: isoDate(plain(b.releaseDate))?.slice(0, 7), // « 2022-11 »
    image: sprite(title) || undefined,
  };
  if (Object.entries(c).some(([k, v]) => k !== "image" && v === undefined)) missing.push(`${title} : ${JSON.stringify(b)}`);
  return c;
});

if (missing.length) throw new Error(`Données manquantes :\n${missing.join("\n")}`);
await save("nikke", characters, { parallel: 4 });
