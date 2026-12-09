// DC Comics : fiches et portraits depuis superhero-api (akabab, données de superherodb), comme Marvel.
import { DC } from "./data/comics-powers.mjs";
import { DC_SPECIES } from "./data/comics-species.mjs";
import { save } from "./lib.mjs";
import { heroes, resize, sheets, teamList, teamMatcher } from "./superhero.mjs";

// Erreurs de la source : pour ces persos DC, « publisher » contient le nom d'une autre identité (Superman → « Superman Prime One-Million »).
const ALIAS_PUBLISHERS = new Set([
  "Superman Prime One-Million", "Batman II", "Batgirl", "Batgirl III", "Batgirl V", "Spoiler", "Oracle", "Nightwing", "Robin II",
  "Robin III", "Red Hood", "Red Robin", "Black Racer", "Speed Demon", "Impulse", "Flash IV", "Aztar",
]);
// Ben 10, Kevin 11, Space Ghost : Cartoon Network. Les autres : doublons d'une identité déjà présente (Robin = Nightwing…).
const EXCLUDED = new Set(["Ben 10", "Kevin 11", "Space Ghost", "Robin", "Batman II", "Oracle", "Robin II", "Robin III", "Flash IV"]);
const all = (await heroes()).filter(
  (h) => (h.biography.publisher === "DC Comics" || ALIAS_PUBLISHERS.has(h.biography.publisher)) && !EXCLUDED.has(h.name),
);

// Noms français des personnages les plus connus ; les autres gardent leur nom anglais.
const FR = {
  Joker: "Le Joker", Penguin: "Le Pingouin", Riddler: "L'Homme-Mystère", Scarecrow: "L'Épouvantail", "Two-Face": "Double-Face",
  "Mister Freeze": "Mister Freeze", "Poison Ivy": "Poison Ivy", "Martian Manhunter": "J'onn J'onzz", "Swamp Thing": "La Créature du marais",
  "Gorilla Grodd": "Gorilla Grodd", "Killer Croc": "Killer Croc", "Wonder Woman": "Wonder Woman", Catwoman: "Catwoman",
  "Lex Luthor": "Lex Luthor", "Ra's Al Ghul": "Ra's al Ghul", "Plastic Man": "Plastic Man", Question: "La Question",
};

// Équipes reconnues dans le texte d'affiliation ; les variantes (Justice League Europe, Titans East…) comptent pour l'équipe principale.
const teamsOf = teamMatcher([
  ["Justice League", "Ligue de justice", "Justice League"], ["Justice Society", "Société de justice", "Justice Society"],
  ["Titans", "Teen Titans"], ["Young Justice", "Young Justice"], ["Legion of Super-Heroes", "Légion des Super-Héros", "Legion of Super-Heroes"],
  ["Green Lantern Corps", "Green Lantern Corps"], ["Sinestro Corps", "Sinestro Corps"], ["Suicide Squad", "Suicide Squad"],
  ["Outsiders", "Outsiders"], ["Batman Family", "Famille Batman", "Batman Family"], ["Birds of Prey", "Birds of Prey"],
  ["Injustice", "Injustice League"], ["Secret Society", "Société secrète des super-vilains", "Secret Society of Super-Villains"],
  ["League of Assassins", "Ligue des assassins", "League of Assassins"], ["Rogues", "Les Lascars", "Rogues"], ["New Gods", "Nouveaux Dieux", "New Gods"],
  ["Crimebusters", "Watchmen"],
]);

const sheet = sheets(all, FR, DC, DC_SPECIES);
// Persos sans catégorie de pouvoir (trop obscurs) retirés.
const dc = all.filter((h) => sheet(h)).map((h) => ({ ...sheet(h), teams: teamList(teamsOf(h)) }));
await save("dc", dc, { resize });
