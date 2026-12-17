// Marvel (comics) et X-Men : fiches et portraits depuis superhero-api (akabab, données de superherodb).
// Deux univers à partir de la même source : tout Marvel, et le sous-ensemble mutant.
import { MARVEL } from "./data/comics-powers.mjs";
import { MARVEL_SPECIES } from "./data/comics-species.mjs";
import { MARVEL_TEAMS } from "./data/comics-teams.mjs";
import { save } from "./lib.mjs";
import { heroes, resize, sheets, teamList, teamMatcher } from "./superhero.mjs";

// Erreurs de la source : pour ces persos Marvel, « publisher » contient le nom d'une autre identité (Thor → « Rune King Thor »).
const ALIAS_PUBLISHERS = new Set([
  "Archangel", "Tempest", "Giant-Man", "Toxin", "Goliath", "Gemini V", "Binary", "Evil Deadpool", "Phoenix", "Power Woman",
  "Iron Lad", "Power Man", "Boom-Boom", "Ms Marvel II", "Spider-Carnage", "Scorpion", "Rune King Thor", "Anti-Venom",
  "Vindicator II", "Anti-Vision", "Thunderbird II", "Ant-Man",
]);
// Captain Planet : série TV. Les autres : doublons d'un perso déjà présent sous un autre nom (Phoenix = Jean Grey…).
const EXCLUDED = new Set(["Captain Planet", "Archangel", "Meltdown", "Evil Deadpool", "Venompool", "Phoenix", "She-Thing", "Tempest", "Venom III"]);
const isMarvel = (p) => p === "Marvel Comics" || ALIAS_PUBLISHERS.has(p);
const all = (await heroes()).filter((h) => isMarvel(h.biography.publisher) && !EXCLUDED.has(h.name));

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

const teamsOf = teamMatcher([
  ["X-Men", "X-Men"], ["X-Force", "X-Force"], ["X-Factor", "X-Factor"], ["New Mutants", "Nouveaux Mutants", "New Mutants"],
  ["Excalibur", "Excalibur"], ["Brotherhood", "Confrérie des mauvais mutants", "Brotherhood of Mutants"],
  ["Hellfire Club", "Club des Damnés", "Hellfire Club"], ["Marauders", "Maraudeurs", "Marauders"], ["Morlocks", "Morlocks"],
  ["Horsemen", "Cavaliers d'Apocalypse", "Horsemen of Apocalypse"], ["Acolytes", "Acolytes"], ["Alpha Flight", "Alpha Flight"],
  ["Avengers", "Avengers"], ["Fantastic Four", "Les 4 Fantastiques", "Fantastic Four"], ["Guardians of the Galaxy", "Gardiens de la Galaxie", "Guardians of the Galaxy"],
  ["Defenders", "Défenseurs", "Defenders"], ["S.H.I.E.L.D.", "S.H.I.E.L.D."], ["Hydra", "Hydra"], ["Thunderbolts", "Thunderbolts"],
  ["Inhumans", "Inhumains", "Inhumans"], ["Sinister Six", "Les Six Sinistres", "Sinister Six"], ["Masters of Evil", "Maîtres du mal", "Masters of Evil"],
  ["Illuminati", "Illuminati"],
], MARVEL_TEAMS);
const MUTANT_TEAMS = new Set(["X-Men", "X-Force", "X-Factor", "New Mutants", "Excalibur", "Brotherhood", "Hellfire Club", "Marauders", "Morlocks", "Horsemen", "Acolytes"]);

const sheet = sheets(all, FR, MARVEL, MARVEL_SPECIES);

// Persos sans catégorie de pouvoir (trop obscurs) retirés.
const known = all.filter((h) => sheet(h));
const marvel = known.map((h) => ({ ...sheet(h), teams: teamList(teamsOf(h)) }));

// X-Men : mutants, et membres dont la première équipe citée est une équipe mutante.
const firstTeam = (h) =>
  teamsOf(h).sort((a, b) => h.connections.groupAffiliation.indexOf(a.match) - h.connections.groupAffiliation.indexOf(b.match))[0];
const mutants = known.filter((h) => h.appearance.race?.startsWith("Mutant") || MUTANT_TEAMS.has(firstTeam(h)?.match));
const xmen = mutants.map((h) => {
  const { name, gender, side, height, hair, powers, image } = sheet(h);
  const teams = teamsOf(h).filter((t) => MUTANT_TEAMS.has(t.match));
  return { name, gender, side, height, hair, powers, teams: teamList(teams), image };
});

await save("marvel", marvel, { resize });
await save("x-men", xmen, { resize });
