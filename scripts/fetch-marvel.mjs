// Marvel (comics) et X-Men : fiches et portraits depuis superhero-api (akabab, données de superherodb).
// Deux univers à partir de la même source : tout Marvel, et le sous-ensemble mutant.
import { get, l, save } from "./lib.mjs";

const API = "https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api";
// Erreurs de la source : pour ces persos Marvel, « publisher » contient le nom d'une autre identité (Thor → « Rune King Thor »).
const ALIAS_PUBLISHERS = new Set([
  "Archangel", "Tempest", "Giant-Man", "Toxin", "Goliath", "Gemini V", "Binary", "Evil Deadpool", "Phoenix", "Power Woman",
  "Iron Lad", "Power Man", "Boom-Boom", "Ms Marvel II", "Spider-Carnage", "Scorpion", "Rune King Thor", "Anti-Venom",
  "Vindicator II", "Anti-Vision", "Thunderbird II", "Ant-Man",
]);
// Captain Planet : série TV. Les autres : doublons d'un perso déjà présent sous un autre nom (Phoenix = Jean Grey…).
const EXCLUDED = new Set(["Captain Planet", "Archangel", "Meltdown", "Evil Deadpool", "Venompool", "Phoenix", "She-Thing", "Tempest", "Venom III"]);
const isMarvel = (p) => p === "Marvel Comics" || ALIAS_PUBLISHERS.has(p);
const all = (await get(`${API}/all.json`)).filter((h) => isMarvel(h.biography.publisher) && !EXCLUDED.has(h.name));

const UNKNOWN = l("Inconnu", "Unknown");
const UNKNOWN_F = l("Inconnue", "Unknown");

// Noms français des personnages les plus connus ; les autres gardent leur nom anglais.
const FR = {
  "Ant-Man": "Ant-Man", Beast: "Le Fauve", "Black Cat": "La Chatte noire", "Captain America": "Captain America",
  "Doctor Doom": "Docteur Fatalis", "Doctor Octopus": "Docteur Octopus", "Doctor Strange": "Docteur Strange",
  "Green Goblin": "Le Bouffon vert", Hawkeye: "Œil-de-Faucon", "Human Torch": "La Torche humaine",
  "Invisible Woman": "La Femme invisible", "Mister Fantastic": "Mister Fantastic", Nightcrawler: "Diablo",
  "Professor X": "Professeur Xavier", "Red Skull": "Crâne rouge", Rogue: "Malicia", Sabretooth: "Dents-de-sabre",
  "Silver Surfer": "Le Surfer d'argent", Storm: "Tornade", Thing: "La Chose", Vision: "La Vision",
  Iceman: "Iceberg", Shadowcat: "Kitty Pryde", "Scarlet Witch": "La Sorcière rouge", Quicksilver: "Vif-Argent",
  Juggernaut: "Le Fléau", Mystique: "Mystique", Toad: "Le Crapaud", Blob: "Le Colosse", Colossus: "Colossus",
  "Emma Frost": "Emma Frost", Kingpin: "Le Caïd", Vulture: "Le Vautour", Rhino: "Le Rhino", Sandman: "L'Homme-Sable",
  Lizard: "Le Lézard", Mysterio: "Mysterio", Electro: "Electro", "Kraven the Hunter": "Kraven le chasseur",
  Abomination: "L'Abomination", "Absorbing Man": "L'Homme-Absorbant",
  "Black Bolt": "Flèche noire", "Moon Knight": "Moon Knight", Punisher: "Le Punisher", "Ghost Rider": "Ghost Rider",
  "Wonder Man": "Wonder Man", Wasp: "La Guêpe", "Yellowjacket": "Yellowjacket", "Winter Soldier": "Le Soldat de l'Hiver",
};

const SPECIES = {
  Human: ["Humain", "Human"], "Human / Radiation": ["Humain modifié", "Altered human"], "Human / Altered": ["Humain modifié", "Altered human"],
  "Human / Cosmic": ["Humain modifié", "Altered human"], Clone: ["Humain modifié", "Altered human"],
  Mutant: ["Mutant", "Mutant"], "Mutant / Clone": ["Mutant", "Mutant"], Inhuman: ["Inhumain", "Inhuman"],
  Asgardian: ["Divinité", "Deity"], "God / Eternal": ["Divinité", "Deity"], "Demi-God": ["Divinité", "Deity"],
  Eternal: ["Éternel", "Eternal"], "Frost Giant": ["Géant des glaces", "Frost Giant"],
  Alien: ["Extraterrestre", "Alien"], Kakarantharaian: ["Extraterrestre", "Alien"], "Zen-Whoberian": ["Extraterrestre", "Alien"],
  Strontian: ["Extraterrestre", "Alien"], "Flora Colossus": ["Extraterrestre", "Alien"], Luphomoid: ["Extraterrestre", "Alien"],
  Spartoi: ["Extraterrestre", "Alien"], "Human-Kree": ["Hybride extraterrestre", "Alien hybrid"], "Human-Spartoi": ["Hybride extraterrestre", "Alien hybrid"],
  "Cosmic Entity": ["Entité cosmique", "Cosmic entity"], Cyborg: ["Cyborg / Androïde", "Cyborg / Android"], Android: ["Cyborg / Androïde", "Cyborg / Android"],
  Demon: ["Démon", "Demon"], Neyaphem: ["Démon", "Demon"], Vampire: ["Vampire", "Vampire"], Symbiote: ["Symbiote", "Symbiote"],
  Atlantean: ["Atlante", "Atlantean"], Animal: ["Animal", "Animal"],
};

// Équipes reconnues dans le texte d'affiliation (y compris les anciennes : « formerly … »).
const TEAMS = [
  ["X-Men", "X-Men"], ["X-Force", "X-Force"], ["X-Factor", "X-Factor"], ["New Mutants", "Nouveaux Mutants", "New Mutants"],
  ["Excalibur", "Excalibur"], ["Brotherhood", "Confrérie des mauvais mutants", "Brotherhood of Mutants"],
  ["Hellfire Club", "Club des Damnés", "Hellfire Club"], ["Marauders", "Maraudeurs", "Marauders"], ["Morlocks", "Morlocks"],
  ["Horsemen", "Cavaliers d'Apocalypse", "Horsemen of Apocalypse"], ["Acolytes", "Acolytes"], ["Alpha Flight", "Alpha Flight"],
  ["Avengers", "Avengers"], ["Fantastic Four", "Les 4 Fantastiques", "Fantastic Four"], ["Guardians of the Galaxy", "Gardiens de la Galaxie", "Guardians of the Galaxy"],
  ["Defenders", "Défenseurs", "Defenders"], ["S.H.I.E.L.D.", "S.H.I.E.L.D."], ["Hydra", "Hydra"], ["Thunderbolts", "Thunderbolts"],
  ["Inhumans", "Inhumains", "Inhumans"], ["Sinister Six", "Les Six Sinistres", "Sinister Six"], ["Masters of Evil", "Maîtres du mal", "Masters of Evil"],
  ["Illuminati", "Illuminati"],
].map(([match, fr, en = fr]) => ({ match, fr, en }));
const MUTANT_TEAMS = new Set(["X-Men", "X-Force", "X-Factor", "New Mutants", "Excalibur", "Brotherhood", "Hellfire Club", "Marauders", "Morlocks", "Horsemen", "Acolytes"]);
const teamsOf = (h) => TEAMS.filter((t) => h.connections.groupAffiliation.includes(t.match));

const COLORS = {
  black: ["Noir", "Black"], brown: ["Brun", "Brown"], brownn: ["Brun", "Brown"], white: ["Blanc", "White"], blond: ["Blond", "Blond"],
  "strawberry blond": ["Blond vénitien", "Strawberry blond"], auburn: ["Auburn", "Auburn"], red: ["Roux / rouge", "Red"],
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

const counts = all.reduce((a, h) => ((a[h.name] = (a[h.name] ?? 0) + 1), a), {});
const sheet = (h) => {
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
const teamList = (teams) => (teams.length ? l(teams.map((t) => t.fr), teams.map((t) => t.en)) : l(["Aucune"], ["None"]));

const marvel = all.map((h) => {
  const { name, gender, side, species, height, weight, hair, eyes, image } = sheet(h);
  return { name, gender, side, species, teams: teamList(teamsOf(h)), height, weight, hair, eyes, image };
});

// X-Men : mutants, et membres dont la première équipe citée est une équipe mutante.
const firstTeam = (h) =>
  teamsOf(h).sort((a, b) => h.connections.groupAffiliation.indexOf(a.match) - h.connections.groupAffiliation.indexOf(b.match))[0];
const mutants = all.filter((h) => h.appearance.race?.startsWith("Mutant") || MUTANT_TEAMS.has(firstTeam(h)?.match));
const xmen = mutants.map((h) => {
  const { name, gender, side, height, hair, eyes, image } = sheet(h);
  const teams = teamsOf(h).filter((t) => MUTANT_TEAMS.has(t.match));
  return { name, gender, side, teams: teamList(teams), height, hair, eyes, image };
});

// Portraits en buste (400×600) : recadrage carré sur le visage.
const resize = { fit: "cover", position: "attention" };
await save("marvel", marvel, { resize });
await save("x-men", xmen, { resize });
