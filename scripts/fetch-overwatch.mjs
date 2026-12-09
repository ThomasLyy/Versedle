// Overwatch : héros, rôles, âge, points de vie et portraits depuis OverFast API (données de overwatch.blizzard.com) ;
// genre déduit des pronoms de la biographie officielle, pays d'origine et espèce écrits à la main.
import { get, l, pool, save } from "./lib.mjs";

const API = "https://overfast-api.tekrop.fr";
const UNKNOWN = l("Inconnu", "Unknown");

const ROLE = { tank: ["Tank", "Tank"], damage: ["Dégâts", "Damage"], support: ["Soutien", "Support"] };
// shortcut: traductions françaises des sous-rôles faites à la main ; reprendre celles du jeu si elles diffèrent.
const SUBROLE = {
  initiator: ["Initiateur", "Initiator"], stalwart: ["Pilier", "Stalwart"], bruiser: ["Cogneur", "Bruiser"],
  flanker: ["Flanqueur", "Flanker"], sharpshooter: ["Tireur d'élite", "Sharpshooter"], specialist: ["Spécialiste", "Specialist"],
  recon: ["Éclaireur", "Recon"], medic: ["Médecin", "Medic"], survivor: ["Survivant", "Survivor"], tactician: ["Tacticien", "Tactician"],
};
const COUNTRY = {
  eg: ["Égypte", "Egypt"], cn: ["Chine", "China"], us: ["États-Unis", "United States"], ht: ["Haïti", "Haiti"], se: ["Suède", "Sweden"],
  kr: ["Corée du Sud", "South Korea"], in: ["Inde", "India"], ng: ["Nigéria", "Nigeria"], ch: ["Suisse", "Switzerland"], tr: ["Turquie", "Turkey"],
  dk: ["Danemark", "Denmark"], jp: ["Japon", "Japan"], uk: ["Royaume-Uni", "United Kingdom"], pe: ["Pérou", "Peru"], au: ["Australie", "Australia"],
  mars: ["Mars", "Mars"], th: ["Thaïlande", "Thailand"], br: ["Brésil", "Brazil"], ws: ["Samoa", "Samoa"], ie: ["Irlande", "Ireland"],
  numbani: ["Numbani", "Numbani"], np: ["Népal", "Nepal"], de: ["Allemagne", "Germany"], nl: ["Pays-Bas", "Netherlands"], ca: ["Canada", "Canada"],
  mx: ["Mexique", "Mexico"], it: ["Italie", "Italy"], fr: ["France", "France"], moon: ["Lune", "Moon"], ru: ["Russie", "Russia"],
};
// Pays d'origine (premier lieu de la fiche officielle, ou nationalité connue quand la fiche ne donne qu'une base) ; null = inconnu.
const ORIGIN = {
  ana: "eg", anran: "cn", ashe: "us", baptiste: "ht", bastion: "se", brigitte: "se", cassidy: "us", dmon: "kr", doctrine: null,
  domina: "in", doomfist: "ng", dva: "kr", echo: "ch", emre: "tr", freja: "dk", genji: "jp", hanzo: "jp", hazard: "uk", hudson: "us",
  illari: "pe", "jetpack-cat": null, "junker-queen": "au", junkrat: "au", juno: "mars", kiriko: "jp", lifeweaver: "th", lucio: "br",
  mauga: "ws", mei: "cn", mercy: "ch", mizuki: "jp", moira: "ie", orisa: "numbani", pharah: "eg", ramattra: "np", reaper: "us",
  reinhardt: "de", roadhog: "au", shion: "jp", sierra: "us", sigma: "nl", sojourn: "ca", "soldier-76": "us", sombra: "mx",
  symmetra: "in", torbjorn: "se", tracer: "uk", vendetta: "it", venture: "ca", widowmaker: "fr", winston: "moon", "wrecking-ball": "moon",
  wuyang: "cn", zarya: "ru", zenyatta: "np",
};
const SPECIES = {
  bastion: "omnic", echo: "omnic", orisa: "omnic", zenyatta: "omnic", ramattra: "omnic", hudson: "omnic", shion: "omnic",
  winston: "animal", "wrecking-ball": "animal", "jetpack-cat": "animal",
};
const SPECIES_NAMES = { human: l("Humain", "Human"), omnic: l("Omniaque / Robot", "Omnic / Robot"), animal: l("Animal", "Animal") };
// Biographie sans pronoms (Ramattra) ou héros non binaire (Venture).
const GENDER_OVERRIDE = { ramattra: "M", venture: "X" };
const GENDER = { M: l("Homme", "Male"), F: l("Femme", "Female"), X: l("Non-binaire", "Non-binary") };
const FR = { "soldier-76": "Soldat : 76" };

function pronounGender(text) {
  const f = text.match(/\b(she|her|hers|herself)\b/gi)?.length ?? 0;
  const m = text.match(/\b(he|him|his|himself)\b/gi)?.length ?? 0;
  return f === m ? undefined : f > m ? "F" : "M";
}

const list = await get(`${API}/heroes`);
const heroes = await pool(list, 2, async (h) => {
  if (!(h.key in ORIGIN)) throw new Error(`Héros inconnu : ${h.key} (l'ajouter à ORIGIN)`);
  const d = await get(`${API}/heroes/${h.key}`);
  const g = GENDER_OVERRIDE[h.key] ?? pronounGender(d.story?.summary ?? "");
  if (!g) throw new Error(`Genre ambigu pour ${h.key} : l'ajouter à GENDER_OVERRIDE`);
  const origin = COUNTRY[ORIGIN[h.key]];
  return {
    name: l(FR[h.key] ?? d.name, d.name),
    gender: GENDER[g],
    role: l(...ROLE[h.role]),
    subrole: l(...SUBROLE[h.subrole]),
    species: SPECIES_NAMES[SPECIES[h.key] ?? "human"],
    origin: origin ? l(...origin) : UNKNOWN,
    age: d.age ?? UNKNOWN,
    health: d.hitpoints.total,
    image: h.portrait,
  };
});
await save("overwatch", heroes);
