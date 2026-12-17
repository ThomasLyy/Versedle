// Dragon Ball Z, GT et Super (le jeu commence à Z), une entrée par forme : « Son Goku (Super Saiyan 2) », « Cell (Forme parfaite) »…
// À FAIRE CONFIRMER par des connaisseurs (voir TODO.md). Tout est écrit à la main.
// Stade : 1 = forme de base, puis chaque transformation dans l'ordre où le perso l'obtient dans l'histoire (tri ↑/↓).
// Âge : à la 1re apparition de l'entrée à partir de Z (même moment que l'arc). Goku adulte, « Son Goku (Enfant) » = début de GT.
// Arc = saga où cette entrée apparaît pour la première fois à partir de Z, séries dans l'ordre de sortie (GT avant Super).
// Les films (Cooler) sont rangés dans la saga de leur époque.
// Portraits des formes : illustrations de Dragon Ball Sparking! Zero (wiki Dragon Ball), sinon AniList.
export const franchise = "Dragon Ball";
export const columns = ["name", "gender", "race", "affiliation", "family", "universe", "age", "stage", "arc"];
// Famille de sang ou par alliance : départage Goku / Vegeta, Goten / Trunks, Raditz / Nappa (mêmes autres indices).
const FAMILY = {
  "Son Goku": "Son", "Son Gohan": "Son", "Son Goten": "Son", Chichi: "Son", Gyumao: "Son", Raditz: "Son", Baddack: "Son",
  Pan: ["Son", "Satan"], Vegeta: "Brief", Trunks: "Brief", "Trunks du futur": "Brief", Bulma: "Brief",
  "Mr. Satan": "Satan", Videl: "Satan", Freezer: "Clan de Freezer", Cooler: "Clan de Freezer", "Roi Cold": "Clan de Freezer",
};
export const arcs = [
  ["Z : Saga Saiyan", "Z: Saiyan Saga"],
  ["Z : Saga Freezer", "Z: Frieza Saga"],
  ["Z : Saga Cell", "Z: Cell Saga"],
  ["Z : Saga Boo", "Z: Buu Saga"],
  ["GT : Saga Baby", "GT: Baby Saga"],
  ["GT : Super C-17 et dragons maléfiques", "GT: Super 17 & Shadow Dragons"],
  ["Super : Beerus et Freezer", "Super: Beerus & Frieza"],
  ["Super : Univers 6", "Super: Universe 6"],
  ["Super : Black Goku", "Super: Goku Black"],
  ["Super : Tournoi du Pouvoir", "Super: Tournament of Power"],
  ["Super : Broly et après", "Super: Broly and beyond"],
];
export const EN = {
  Homme: "Male", Femme: "Female", Inconnu: "Unknown", Inconnue: "Unknown",
  "1 · Enfant": "1 · Child", "2 · Adolescent": "2 · Teen", "3 · Adulte": "3 · Adult", "4 · Âgé": "4 · Elderly",
  Saiyan: "Saiyan", Terrien: "Earthling", Namek: "Namekian", "Race de Freezer": "Frieza Race", "Androïde": "Android",
  "Bio-Androïde": "Bio-Android", Majin: "Majin", "Kaïo": "Kai", Ange: "Angel", "Démon": "Demon", Animal: "Animal",
  Brench: "Brench-seijin", "Céréalien": "Cerealian", Tuffle: "Tuffle", Mutant: "Mutant", Dragon: "Dragon",
  "Combattants Z": "Z Fighters", "Capsule Corp.": "Capsule Corp.", "Kame House": "Kame House", "Famille Son": "Son Family",
  "Famille Satan": "Satan Family", "Palais de Dieu": "Lookout", "Tour de Karin": "Korin Tower", "Kaïoshins": "Kais",
  "Dieux et anges": "Gods and Angels", "Équipe Univers 6": "Team Universe 6", "Troupes de l'Orgueil": "Pride Troopers",
  "Plan Zéro Mortel": "Zero Mortals Plan", "Armée de Freezer": "Frieza Force", "Commando Ginyu": "Ginyu Force",
  "Armée de Cooler": "Cooler's Armored Squadron", "Ruban Rouge": "Red Ribbon Army", "Armée de Babidi": "Babidi's Army",
  "Gang de Pilaf": "Pilaf Gang", "Clan de Piccolo Daimaô": "Demon King Piccolo's clan", "Indépendant": "Independent",
  "Machines mutantes": "Machine Mutants", "Dragons maléfiques": "Shadow Dragons",
  Tous: "All", Aucune: "None", "Clan de Freezer": "Frieza's clan",
};
export const ANILIST = { "Mr. Satan": "Mister Satan", "Super 17": "Super 17", "Dr. Myuu": "Myuu" };
/** Portrait imposé (nom anglais → fichier du wiki IMAGE_WIKI) : chaque forme a le sien, AniList n'en a qu'un par perso. */
export const IMAGES = {};
// Portraits du wiki Dragon Ball (Fandom), téléchargés avec FANDOM_HEADERS (scripts/lib.mjs).
export const IMAGE_WIKI = "https://dragonball.fandom.com/api.php";

const wiki = (file) => file;
const art = (name) => `Sparking! Zero - ${name} artwork.png`;
const M = "Homme", F = "Femme";
const KID = "1 · Enfant", TEEN = "2 · Adolescent", ADULT = "3 · Adulte", OLD = "4 · Âgé", UNK = "Inconnu";
const SA = "Saiyan", HY = ["Saiyan", "Terrien"], HU = "Terrien", NA = "Namek", FR = "Race de Freezer", AN = "Androïde", U = "Inconnue";
const Z = "Combattants Z", FF = "Armée de Freezer", RR = "Ruban Rouge", GODS = "Dieux et anges", U6 = "Équipe Univers 6";

export const rows = [];
/** Un perso et ses formes : [nom de forme fr, nom en, arc, âge, portrait, stade (sinon rang dans la liste)], la 1re est la forme de base. */
function add(fr, en, gender, race, affiliation, universe, forms) {
  forms.forEach(([formFr, formEn, arc, age, image, stage], i) => {
    const nameFr = formFr ? `${fr} (${formFr})` : fr;
    const nameEn = formFr ? `${en} (${formEn})` : en;
    if (nameEn !== nameFr) EN[nameFr] = nameEn;
    if (image) IMAGES[nameEn] = image;
    rows.push([nameFr, gender, race, affiliation, FAMILY[fr] ?? "Aucune", universe, age, stage ?? i + 1, arc]);
  });
}
const one = (fr, en, gender, race, affiliation, universe, arc, age, image) =>
  add(fr, en, gender, race, affiliation, universe, [[null, null, arc, age, image]]);

add("Son Goku", "Goku", M, SA, Z, "7", [
  [null, null, 1, ADULT, art("Goku (Z-Early)")],
  ["Super Saiyan", "Super Saiyan", 2, ADULT, art("SSJ Goku (Z-Mid)")],
  ["Super Saiyan 2", "Super Saiyan 2", 4, ADULT, art("SSJ2 Goku (Z-End)")],
  ["Super Saiyan 3", "Super Saiyan 3", 4, ADULT, art("SSJ3 Goku (Z-End)")],
  ["Super Saiyan God", "Super Saiyan God", 7, ADULT, art("SSJ God Goku (Super)")],
  ["Super Saiyan Blue", "Super Saiyan Blue", 7, ADULT, art("SSJ Blue Goku (Super)")],
  ["Ultra Instinct", "Ultra Instinct", 10, ADULT, art("Ultra Instinct Goku (Super)")],
  ["Super Saiyan 4", "Super Saiyan 4", 5, ADULT, art("SSJ4 Goku (GT)")],
  ["Enfant", "Kid", 5, KID, art("Goku (GT)"), 1], // rajeuni par les Dragon Balls noires, forme de base
]);
add("Vegeta", "Vegeta", M, SA, Z, "7", [
  [null, null, 1, ADULT, art("Vegeta (Z-Scouter)")],
  ["Super Saiyan", "Super Saiyan", 3, ADULT, art("SSJ Vegeta (Z-Early)")],
  ["Super Saiyan 2", "Super Saiyan 2", 4, ADULT, art("SSJ2 Vegeta (Z-End)")],
  ["Super Saiyan Blue", "Super Saiyan Blue", 7, ADULT, art("SSJ Blue Vegeta (Super)")],
  ["Ultra Ego", "Ultra Ego", 11, ADULT, wiki("Ultra Ego Vegeta (Digital Colored Manga).png")],
  ["Super Saiyan 4", "Super Saiyan 4", 6, ADULT, art("SSJ4 Vegeta (GT)")],
]);
add("Son Gohan", "Gohan", M, HY, Z, "7", [
  [null, null, 1, KID, art("Gohan (Kid)")],
  ["Super Saiyan", "Super Saiyan", 3, KID, art("SSJ Gohan (Teen)")],
  ["Super Saiyan 2", "Super Saiyan 2", 3, KID, art("SSJ2 Gohan (Teen)")],
  ["Ultime", "Ultimate", 4, TEEN, art("Ultimate Gohan")],
  ["Beast", "Beast", 11, ADULT, art("Gohan Beast")],
]);
add("Son Goten", "Goten", M, HY, Z, "7", [
  [null, null, 4, KID, art("Goten")], ["Super Saiyan", "Super Saiyan", 4, KID, art("SSJ Goten")],
]);
// Trunks bébé apparaît pendant la saga Cell, rangé à la saga Boo où il combat enfant.
add("Trunks", "Trunks", M, HY, Z, "7", [
  [null, null, 4, KID, art("Kid Trunks")], ["Super Saiyan", "Super Saiyan", 4, KID, art("SSJ Kid Trunks")],
]);
add("Trunks du futur", "Future Trunks", M, HY, Z, "7", [
  [null, null, 3, TEEN, art("Future Trunks")],
  ["Super Saiyan", "Super Saiyan", 3, TEEN, art("SSJ Future Trunks")],
  ["Super Saiyan Rage", "Super Saiyan Rage", 9, ADULT, wiki("Rage Trunks.png")],
]);
add("Piccolo", "Piccolo", M, NA, Z, "7", [
  [null, null, 1, ADULT, art("Piccolo")], ["Orange", "Orange", 11, ADULT, art("Orange Piccolo")],
]);
add("Broly", "Broly", M, SA, FF, "7", [
  [null, null, 11, ADULT, art("Broly (Super)")],
  ["Super Saiyan Full Power", "Full Power Super Saiyan", 11, ADULT, art("LSSJ Broly (Super)")],
]);
add("Freezer", "Frieza", M, FR, FF, "7", [
  [null, null, 2, ADULT, art("1st Form Frieza (Z)")],
  ["Deuxième forme", "Second Form", 2, ADULT, art("2nd Form Frieza (Z)")],
  ["Troisième forme", "Third Form", 2, ADULT, art("3rd Form Frieza (Z)")],
  ["Forme finale", "Final Form", 2, ADULT, art("4th Form Frieza (Z)")],
  ["Golden", "Golden", 7, ADULT, art("Golden Frieza")],
  ["Black", "Black", 11, ADULT, wiki("Black Frieza Render.png")],
]);
add("Cooler", "Cooler", M, FR, "Armée de Cooler", "7", [
  [null, null, 2, ADULT, art("Cooler")], ["Forme finale", "Final Form", 2, ADULT, art("Final Form Cooler")],
]);
add("Cell", "Cell", M, "Bio-Androïde", RR, "7", [
  [null, null, 3, ADULT, art("Imperfect Cell")],
  ["Semi-parfait", "Semi-Perfect", 3, ADULT, art("Semi-Perfect Cell")],
  ["Forme parfaite", "Perfect Form", 3, ADULT, art("Perfect Cell")],
  ["Super Perfect", "Super Perfect", 3, ADULT, art("Super Perfect Cell")],
]);
add("Majin Boo", "Majin Buu", M, "Majin", "Armée de Babidi", "7", [
  [null, null, 4, UNK, art("Majin Buu")], ["Super", "Super", 4, ADULT, art("Super Buu")], ["Originel", "Kid", 4, KID, art("Kid Buu")],
]);

one("Bulma", "Bulma", F, HU, "Capsule Corp.", "7", 1, ADULT);
one("Krilin", "Krillin", M, HU, Z, "7", 1, ADULT);
one("Yamcha", "Yamcha", M, HU, Z, "7", 1, ADULT);
one("Ten Shin Han", "Tien Shinhan", M, HU, Z, "7", 1, ADULT);
one("Chaozu", "Chiaotzu", M, HU, Z, "7", 1, ADULT);
one("Tortue Géniale", "Master Roshi", M, HU, "Kame House", "7", 1, OLD);
one("Lunch", "Launch", F, HU, "Kame House", "7", 1, ADULT);
one("Oolong", "Oolong", M, "Animal", "Kame House", "7", 1, UNK);
one("Plume", "Puar", "Inconnu", "Animal", "Kame House", "7", 1, UNK);
one("Chichi", "Chi-Chi", F, HU, "Famille Son", "7", 1, ADULT);
one("Gyumao", "Ox-King", M, HU, "Famille Son", "7", 1, ADULT);
one("Yajirobe", "Yajirobe", M, HU, "Tour de Karin", "7", 1, ADULT);
one("Maître Karin", "Korin", M, "Animal", "Tour de Karin", "7", 1, OLD);
one("Kamisama", "Kami", M, NA, "Palais de Dieu", "7", 1, OLD, wiki("KamiGarlicJuniorSagaNV.png"));
one("Mr. Popo", "Mr. Popo", M, U, "Palais de Dieu", "7", 1, UNK);
// Gang de Pilaf : 1re apparition à partir de Z = début de GT.
one("Pilaf", "Pilaf", M, HU, "Gang de Pilaf", "7", 5, ADULT);
one("Mai", "Mai", F, HU, "Gang de Pilaf", "7", 5, ADULT);
one("Shu", "Shu", M, "Animal", "Gang de Pilaf", "7", 5, UNK, wiki("ShuS3.png"));
one("Raditz", "Raditz", M, SA, FF, "7", 1, ADULT);
one("Nappa", "Nappa", M, SA, FF, "7", 1, ADULT);
one("Maître Kaïo", "King Kai", M, "Kaïo", "Kaïoshins", "7", 1, ADULT);
one("Baddack", "Bardock", M, SA, FF, "7", 2, ADULT);
one("Roi Cold", "King Cold", M, FR, FF, "7", 3, ADULT);
one("Zabon", "Zarbon", M, U, FF, "7", 2, ADULT);
one("Doria", "Dodoria", M, U, FF, "7", 2, ADULT);
one("Capitaine Ginyu", "Captain Ginyu", M, U, "Commando Ginyu", "7", 2, ADULT);
one("Reacum", "Recoome", M, U, "Commando Ginyu", "7", 2, ADULT);
one("Barta", "Burter", M, U, "Commando Ginyu", "7", 2, ADULT);
one("Jeece", "Jeice", M, "Brench", "Commando Ginyu", "7", 2, ADULT);
one("Guldo", "Guldo", M, U, "Commando Ginyu", "7", 2, ADULT);
one("Dende", "Dende", M, NA, "Palais de Dieu", "7", 2, KID);
one("Dr Gero", "Dr. Gero", M, AN, RR, "7", 3, OLD);
one("C-16", "Android 16", M, AN, RR, "7", 3, ADULT);
one("C-17", "Android 17", M, AN, Z, "7", 3, ADULT);
one("C-18", "Android 18", F, AN, Z, "7", 3, ADULT);
one("C-19", "Android 19", M, AN, RR, "7", 3, ADULT);
one("Videl", "Videl", F, HU, "Famille Satan", "7", 4, TEEN);
one("Mr. Satan", "Mr. Satan", M, HU, "Famille Satan", "7", 3, ADULT);
one("Babidi", "Babidi", M, U, "Armée de Babidi", "7", 4, UNK);
one("Dabra", "Dabura", M, "Démon", "Armée de Babidi", "7", 4, ADULT);
one("Kaïoshin", "Supreme Kai", M, "Kaïo", "Kaïoshins", "7", 4, ADULT);
one("Kibito", "Kibito", M, "Kaïo", "Kaïoshins", "7", 4, ADULT);
one("Vieux Kaïoshin", "Elder Kai", M, "Kaïo", "Kaïoshins", "7", 4, OLD);
one("Oub", "Uub", M, HU, Z, "7", 4, KID);
one("Pan", "Pan", F, HY, "Famille Son", "7", 4, KID);
one("Baby", "Baby", M, "Tuffle", "Machines mutantes", "7", 5, ADULT, art("Baby Vegeta (GT)"));
one("Dr Myuu", "Dr. Myuu", M, "Mutant", "Machines mutantes", "7", 5, ADULT);
one("Super C-17", "Super 17", M, AN, RR, "7", 6, ADULT, wiki("S17_infobox.PNG"));
one("Omega Shenron", "Omega Shenron", M, "Dragon", "Dragons maléfiques", "7", 6, UNK, art("Omega Shenron"));
one("Beerus", "Beerus", M, U, GODS, "7", 7, ADULT);
one("Whis", "Whis", M, "Ange", GODS, "7", 7, ADULT);
one("Champa", "Champa", M, U, GODS, "6", 8, ADULT);
one("Vados", "Vados", F, "Ange", GODS, "6", 8, ADULT);
one("Hit", "Hit", M, U, U6, "6", 8, ADULT);
one("Cabba", "Cabba", M, SA, U6, "6", 8, TEEN);
one("Frost", "Frost", M, FR, U6, "6", 8, ADULT);
one("Caulifla", "Caulifla", F, SA, U6, "6", 10, TEEN);
one("Kale", "Kale", F, SA, U6, "6", 10, TEEN);
one("Zeno", "Zeno", M, U, GODS, "Tous", 9, KID);
one("Zamasu", "Zamasu", M, "Kaïo", "Plan Zéro Mortel", "10", 9, ADULT);
one("Black Goku", "Goku Black", M, ["Kaïo", "Saiyan"], "Plan Zéro Mortel", "10", 9, ADULT);
one("Jiren", "Jiren", M, U, "Troupes de l'Orgueil", "11", 10, ADULT);
one("Toppo", "Toppo", M, U, "Troupes de l'Orgueil", "11", 10, ADULT);
one("Moro", "Moro", M, U, "Indépendant", "7", 11, OLD);
one("Granolah", "Granolah", M, "Céréalien", "Indépendant", "7", 11, ADULT);
