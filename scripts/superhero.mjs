// Fiches communes aux univers comics (Marvel, X-Men, DC) : superhero-api (akabab, données de superherodb).
import { get, l } from "./lib.mjs";

const API = "https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api";
export const heroes = () => get(`${API}/all.json`);

const UNKNOWN = l("Inconnu", "Unknown");
const UNKNOWN_F = l("Inconnue", "Unknown");

const ALIEN = ["Extraterrestre", "Alien"];
const ALTERED = ["Humain modifié", "Altered human"];
const DEITY = ["Divinité", "Deity"];
const SPECIES = {
  Human: ["Humain", "Human"], "Human / Radiation": ALTERED, "Human / Altered": ALTERED, "Human / Cosmic": ALTERED, Clone: ALTERED,
  Metahuman: ["Méta-humain", "Metahuman"],
  Mutant: ["Mutant", "Mutant"], "Mutant / Clone": ["Mutant", "Mutant"], Inhuman: ["Inhumain", "Inhuman"],
  Asgardian: DEITY, "God / Eternal": DEITY, "Demi-God": DEITY, "New God": DEITY, Amazon: ["Amazone", "Amazon"],
  Eternal: ["Éternel", "Eternal"], "Frost Giant": ["Géant des glaces", "Frost Giant"],
  Kryptonian: ["Kryptonien", "Kryptonian"], Bizarro: ["Kryptonien", "Kryptonian"],
  Alien: ALIEN, Kakarantharaian: ALIEN, "Zen-Whoberian": ALIEN, Strontian: ALIEN, "Flora Colossus": ALIEN, Luphomoid: ALIEN, Spartoi: ALIEN,
  Ungaran: ALIEN, Bolovaxian: ALIEN, Czarnian: ALIEN, Martian: ALIEN, Talokite: ALIEN, Korugaran: ALIEN, Tamaranean: ALIEN, Parademon: ALIEN,
  "Human-Kree": ["Hybride extraterrestre", "Alien hybrid"], "Human-Spartoi": ["Hybride extraterrestre", "Alien hybrid"],
  "Human-Vuldarian": ["Hybride extraterrestre", "Alien hybrid"],
  "Cosmic Entity": ["Entité cosmique", "Cosmic entity"], "Black Racer": ["Entité cosmique", "Cosmic entity"],
  Cyborg: ["Cyborg / Androïde", "Cyborg / Android"], Android: ["Cyborg / Androïde", "Cyborg / Android"],
  Demon: ["Démon", "Demon"], Neyaphem: ["Démon", "Demon"], Vampire: ["Vampire", "Vampire"], Zombie: ["Mort-vivant", "Undead"],
  Symbiote: ["Symbiote", "Symbiote"], Atlantean: ["Atlante", "Atlantean"], Animal: ["Animal", "Animal"], Gorilla: ["Animal", "Animal"],
};

const COLORS = {
  black: ["Noir", "Black"], brown: ["Brun", "Brown"], brownn: ["Brun", "Brown"], bown: ["Brun", "Brown"], white: ["Blanc", "White"],
  blond: ["Blond", "Blond"], "strawberry blond": ["Blond vénitien", "Strawberry blond"], auburn: ["Auburn", "Auburn"], red: ["Roux / rouge", "Red"],
  purple: ["Violet", "Purple"], violet: ["Violet", "Purple"], indigo: ["Violet", "Purple"], magenta: ["Rose", "Pink"], pink: ["Rose", "Pink"],
  orange: ["Orange", "Orange"], blue: ["Bleu", "Blue"], green: ["Vert", "Green"], grey: ["Gris", "Grey"], silver: ["Argent", "Silver"],
  yellow: ["Jaune", "Yellow"], gold: ["Doré", "Gold"], amber: ["Ambre", "Amber"], hazel: ["Noisette", "Hazel"],
  "no hair": ["Aucun", "None"],
};
// « red / orange », « yellow (without irises) » : on garde la première couleur.
function color(raw) {
  const key = raw.toLowerCase().split(/\s*[/(]/)[0].trim();
  if (key === "-" || key === "") return UNKNOWN;
  const c = COLORS[key];
  if (!c) throw new Error(`Couleur inconnue : ${raw}`);
  return l(c[0], c[1]);
}

/** "203 cm" / "30.5 meters" → cm ; "441 kg" / "9 tons" → kg ; 0 = inconnu. */
function measure(raw, unit) {
  const [n, u] = raw.split(" ");
  const v = Number(n.replace(",", "")) * ({ meters: 100, tons: 1000 }[u] ?? 1);
  return v > 0 ? Math.round(v) : unit === "cm" ? UNKNOWN_F : UNKNOWN;
}

/** Équipes [texte cherché, fr, en?] reconnues dans le texte d'affiliation (y compris les anciennes : « formerly … »). */
export const teamMatcher = (list) => {
  const teams = list.map(([match, fr, en = fr]) => ({ match, fr, en }));
  return (h) => teams.filter((t) => h.connections.groupAffiliation.includes(t.match));
};
export const teamList = (teams) => (teams.length ? l(teams.map((t) => t.fr), teams.map((t) => t.en)) : l(["Aucune"], ["None"]));

/** Fiche de base ; `FR` traduit les noms connus, un nom porté par plusieurs persos reçoit l'identité civile entre parenthèses. */
export function sheets(all, FR) {
  const counts = all.reduce((a, h) => ((a[h.name] = (a[h.name] ?? 0) + 1), a), {});
  return (h) => {
    const race = h.appearance.race;
    if (race && !SPECIES[race]) throw new Error(`Espèce inconnue : ${race} (${h.name})`);
    const nameEn = counts[h.name] > 1 ? `${h.name} (${h.biography.fullName})` : h.name;
    return {
      name: l(FR[h.name] ? nameEn.replace(h.name, FR[h.name]) : nameEn, nameEn),
      gender: { Male: l("Homme", "Male"), Female: l("Femme", "Female") }[h.appearance.gender] ?? UNKNOWN,
      side: { good: l("Héros", "Hero"), bad: l("Vilain", "Villain"), neutral: l("Neutre", "Neutral") }[h.biography.alignment] ?? UNKNOWN,
      species: race ? l(...SPECIES[race]) : UNKNOWN_F,
      height: measure(h.appearance.height[1], "cm"),
      weight: measure(h.appearance.weight[1], "kg"),
      hair: color(h.appearance.hairColor),
      eyes: color(h.appearance.eyeColor),
      image: h.images.md,
    };
  };
}

// Portraits en buste (400×600) : recadrage carré sur le visage.
export const resize = { fit: "cover", position: "attention" };
