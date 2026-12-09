// Final Fantasy Brave Exvius : unités depuis le wiki Fandom (infobox « Unit Infobox »), jeu d'origine compris.
// Sprites du jeu (pixel art) depuis le dépôt ffbeEquip, nommés par l'id de l'unité : Fandom refuse ses images aux scripts.
import { infobox, l, mediawiki, plain, save } from "./lib.mjs";

const wiki = mediawiki("https://exvius.fandom.com/api.php");
const GENDERS = { Female: l("Femme", "Female"), Male: l("Homme", "Male"), Other: l("Autre", "Other") };
const RACES = {
  Human: l("Humain", "Human"), Machina: l("Machina", "Machina"), Beast: l("Bête", "Beast"), Demon: l("Démon", "Demon"),
  Avian: l("Oiseau", "Avian"), Aquatic: l("Aquatique", "Aquatic"), Reaper: l("Faucheur", "Reaper"), Dragon: "Dragon",
  Fairy: l("Fée", "Fairy"), Stone: l("Pierre", "Stone"),
};
const ROLES = {
  "Physical Attacker": l("Attaquant physique", "Physical Attacker"), "Magic Attacker": l("Attaquant magique", "Magic Attacker"),
  "Physical Tank": l("Tank physique", "Physical Tank"), "Magic Tank": l("Tank magique", "Magic Tank"),
  Support: l("Soutien", "Support"), Healer: l("Soigneur", "Healer"), Debuffer: l("Affaiblisseur", "Debuffer"),
  Versatile: l("Polyvalent", "Versatile"), EXP: "EXP",
};
const AVAILABILITY = {
  No: l("Permanente", "Permanent"), "": l("Permanente", "Permanent"), Yes: l("Limitée", "Limited"),
  Seasonal: l("Saisonnière", "Seasonal"), Collaboration: "Collab",
};
const rarity = (v) => (/^\d$/.test(v) ? `${v}★` : v); // « NV » (Neo Vision) tel quel

const titles = await wiki.category("Units");
const texts = await wiki.wikitexts(titles);

const characters = titles.flatMap((title) => {
  const b = infobox(texts.get(title), "Unit Infobox");
  if (!b) return []; // pots, Gigantuars… : unités d'amélioration sans fiche
  // Liste des rôles : l'indice est partiel quand une partie seulement est commune.
  const roles = plain(b.role).split(/,\s*/).filter(Boolean).map((r) => ROLES[r] ?? r);
  return [{
    name: title,
    origin: plain(b.origin),
    gender: GENDERS[plain(b.gender)],
    race: RACES[plain(b.race)] ?? plain(b.race),
    baseRarity: rarity(plain(b["min-rarity"])),
    maxRarity: rarity(plain(b["max-rarity"])),
    role: roles.length ? l(roles.map((r) => r.fr ?? r), roles.map((r) => r.en ?? r)) : l("Aucun", "None"),
    availability: AVAILABILITY[plain(b.limited)],
    image: `https://raw.githubusercontent.com/lyrgard/ffbeEquip/master/static/img/units/unit_icon_${plain(b.id)}.png`,
  }];
});

await save("ffbe", characters, { resize: { kernel: "nearest" } }); // pixel art : agrandi sans flou
