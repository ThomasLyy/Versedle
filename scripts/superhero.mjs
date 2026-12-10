// Fiches communes aux univers comics (Marvel, X-Men, DC) : superhero-api (akabab, données de superherodb).
import { POWER_NAMES } from "./data/comics-powers.mjs";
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

/** Équipes [texte cherché, fr, en?] reconnues dans le texte d'affiliation (y compris les anciennes : « formerly … »). */
export const teamMatcher = (list, extra = {}) => {
  const teams = list.map(([match, fr, en = fr]) => ({ match, fr, en }));
  for (const m of Object.values(extra).flat())
    if (!teams.some((t) => t.match === m)) throw new Error(`Équipe inconnue : ${m}`);
  return (h) => teams.filter((t) => h.connections.groupAffiliation.includes(t.match) || extra[h.name]?.includes(t.match));
};
export const teamList = (teams) => (teams.length ? l(teams.map((t) => t.fr), teams.map((t) => t.en)) : l(["Aucune"], ["None"]));

/**
 * Fiche de base ; `FR` traduit les noms connus, un nom porté par plusieurs persos reçoit l'identité civile entre parenthèses.
 * `POWERS` (scripts/data/comics-powers.mjs) donne les catégories de pouvoir : un perso absent renvoie null et sort du jeu.
 * `SPECIES_FIX` (scripts/data/comics-species.mjs) complète l'espèce quand la source ne la donne pas.
 */
export function sheets(all, FR, POWERS, SPECIES_FIX = {}) {
  const counts = all.reduce((a, h) => ((a[h.name] = (a[h.name] ?? 0) + 1), a), {});
  return (h) => {
    const nameEn = counts[h.name] > 1 ? `${h.name} (${h.biography.fullName})` : h.name;
    const codes = POWERS[nameEn];
    if (!codes) return null;
    const race = h.appearance.race ?? SPECIES_FIX[nameEn];
    if (race && !SPECIES[race]) throw new Error(`Espèce inconnue : ${race} (${h.name})`);
    return {
      name: l(FR[h.name] ? nameEn.replace(h.name, FR[h.name]) : nameEn, nameEn),
      gender: { Male: l("Homme", "Male"), Female: l("Femme", "Female") }[h.appearance.gender] ?? UNKNOWN,
      side: { good: l("Héros", "Hero"), bad: l("Vilain", "Villain"), neutral: l("Neutre", "Neutral") }[h.biography.alignment] ?? UNKNOWN,
      species: race ? l(...SPECIES[race]) : UNKNOWN_F,
      powers: l([...codes].map((c) => POWER_NAMES[c][0]), [...codes].map((c) => POWER_NAMES[c][1])),
      image: h.images.md,
    };
  };
}

// Portraits en buste (400×600) : recadrage carré sur le visage.
export const resize = { fit: "cover", position: "attention" };
