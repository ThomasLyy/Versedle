// Terre du Milieu : les persos importants des 6 films de Peter Jackson (Le Hobbit et Le Seigneur des Anneaux). Tout est écrit à la main.
// À FAIRE CONFIRMER par des connaisseurs : armes des nains (accessoires des films), âges de naissance des elfes.
// Affiliations : une ou plusieurs (indice partiel). Famille : départage les frères nains, les hobbits, les maisons royales.
// Né au : 0 = avant les Âges (les Ainur), puis Premier, Deuxième, Troisième Âge (tri ↑/↓). « Inconnu » quand rien n'est établi.
// 1re apparition : films dans l'ordre de l'histoire (Le Hobbit 1→3 puis Le Seigneur des Anneaux 1→3).
export const films = [
  ["Un voyage inattendu", "An Unexpected Journey"],
  ["La Désolation de Smaug", "The Desolation of Smaug"],
  ["La Bataille des Cinq Armées", "The Battle of the Five Armies"],
  ["La Communauté de l'anneau", "The Fellowship of the Ring"],
  ["Les Deux Tours", "The Two Towers"],
  ["Le Retour du roi", "The Return of the King"],
];
export const ages = [
  ["Avant les Âges", "Before the Ages"],
  ["Premier Âge", "First Age"],
  ["Deuxième Âge", "Second Age"],
  ["Troisième Âge", "Third Age"],
];
export const EN = {
  Homme: "Male", Femme: "Female", Aucun: "None", Aucune: "None", Inconnu: "Unknown",
  Hobbit: "Hobbit", Humain: "Human", Elfe: "Elf", Nain: "Dwarf", Maia: "Maia", Orque: "Orc", "Uruk-hai": "Uruk-hai", Ent: "Ent",
  Dragon: "Dragon", Araignée: "Spider", Aigle: "Eagle", "Change-peau": "Skin-changer", "Spectre de l'Anneau": "Ringwraith",
  "Communauté de l'Anneau": "Fellowship of the Ring", "Compagnie de Thorin": "Thorin's Company", "Conseil blanc": "White Council",
  "Dernière Alliance": "Last Alliance", Gondor: "Gondor", Rohan: "Rohan", Mordor: "Mordor", Isengard: "Isengard",
  Fondcombe: "Rivendell", Lothlórien: "Lothlórien", "Royaume sylvestre": "Woodland Realm", Erebor: "Erebor", "Monts de Fer": "Iron Hills",
  Lacville: "Lake-town", Bree: "Bree", "La Comté": "The Shire", Gundabad: "Gundabad", "Ville des Gobelins": "Goblin-town",
  Fangorn: "Fangorn", "Grands Aigles": "Great Eagles",
  Sacquet: "Baggins", Gamegie: "Gamgee", Brandebouc: "Brandybuck", Touque: "Took", "Lignée de Durin": "Line of Durin",
  "Fils de Fundin": "Sons of Fundin", "Fils de Gróin": "Sons of Gróin", "Frères Ri": "Ri brothers", "Cousins Ur": "Ur cousins",
  "Maison d'Eorl": "House of Eorl", Intendants: "Stewards", "Lignée d'Elendil": "Line of Elendil", "Maison d'Elrond": "House of Elrond",
  "Maison de Galadriel": "House of Galadriel", "Maison de Thranduil": "House of Thranduil", "Lignée de Girion": "Line of Girion",
  "Clan d'Azog": "Azog's clan",
  Épée: "Sword", Arc: "Bow", Hache: "Axe", Bâton: "Staff", Dague: "Dagger", Lance: "Spear", "Masse d'armes": "Mace",
  Fléau: "Flail", Fronde: "Slingshot", Fouet: "Whip", Pioche: "Mattock", Marteau: "Hammer",
};
const M = "Homme", F = "Femme", X = "Aucun";
const FEL = "Communauté de l'Anneau", TC = "Compagnie de Thorin", WC = "Conseil blanc", LA = "Dernière Alliance";
const NONE = ["Aucune"];

// [nom FR, nom EN, genre, race, affiliations, famille, armes, né au (0-3), 1re apparition (1-6)]
export const rows = [
  // La Communauté
  ["Frodon Sacquet", "Frodo Baggins", M, "Hobbit", [FEL], "Sacquet", ["Épée"], 3, 1],
  ["Sam Gamegie", "Samwise Gamgee", M, "Hobbit", [FEL], "Gamegie", ["Épée"], 3, 4],
  ["Merry Brandebouc", "Merry Brandybuck", M, "Hobbit", [FEL, "Rohan"], "Brandebouc", ["Épée"], 3, 4],
  ["Pippin Touque", "Pippin Took", M, "Hobbit", [FEL, "Gondor"], "Touque", ["Épée"], 3, 4],
  ["Gandalf", "Gandalf", M, "Maia", [FEL, TC, WC], "Aucune", ["Bâton", "Épée"], 0, 1],
  ["Aragorn", "Aragorn", M, "Humain", [FEL, "Gondor"], "Lignée d'Elendil", ["Épée"], 3, 4],
  ["Legolas", "Legolas", M, "Elfe", [FEL, "Royaume sylvestre"], "Maison de Thranduil", ["Arc", "Dague"], "Inconnu", 2],
  ["Gimli", "Gimli", M, "Nain", [FEL], "Fils de Gróin", ["Hache"], 3, 4],
  ["Boromir", "Boromir", M, "Humain", [FEL, "Gondor"], "Intendants", ["Épée"], 3, 4],
  // Hobbits et gens de Bree
  ["Bilbon Sacquet", "Bilbo Baggins", M, "Hobbit", [TC], "Sacquet", ["Épée"], 3, 1],
  ["Rosie Chaumine", "Rosie Cotton", F, "Hobbit", ["La Comté"], "Gamegie", ["Aucune"], 3, 4],
  ["Prosper Poiredebeurré", "Barliman Butterbur", M, "Humain", ["Bree"], "Aucune", ["Aucune"], 3, 4],
  ["Gollum", "Gollum", M, "Hobbit", NONE, "Aucune", ["Aucune"], 3, 1],
  ["Déagol", "Déagol", M, "Hobbit", NONE, "Aucune", ["Aucune"], 3, 6],
  // Elfes
  ["Elrond", "Elrond", M, "Elfe", ["Fondcombe", WC], "Maison d'Elrond", ["Épée"], 1, 1],
  ["Arwen", "Arwen", F, "Elfe", ["Fondcombe"], "Maison d'Elrond", ["Épée"], 3, 4],
  ["Lindir", "Lindir", M, "Elfe", ["Fondcombe"], "Aucune", ["Aucune"], "Inconnu", 1],
  ["Galadriel", "Galadriel", F, "Elfe", ["Lothlórien", WC], "Maison de Galadriel", ["Aucune"], 1, 1],
  ["Celeborn", "Celeborn", M, "Elfe", ["Lothlórien"], "Maison de Galadriel", ["Aucune"], 1, 4],
  ["Haldir", "Haldir", M, "Elfe", ["Lothlórien"], "Aucune", ["Arc", "Épée"], "Inconnu", 4],
  ["Thranduil", "Thranduil", M, "Elfe", ["Royaume sylvestre"], "Maison de Thranduil", ["Épée"], "Inconnu", 1],
  ["Tauriel", "Tauriel", F, "Elfe", ["Royaume sylvestre"], "Aucune", ["Arc", "Dague"], 3, 2],
  ["Gil-galad", "Gil-galad", M, "Elfe", [LA], "Aucune", ["Lance"], 1, 4],
  // Hommes
  ["Isildur", "Isildur", M, "Humain", [LA, "Gondor"], "Lignée d'Elendil", ["Épée"], 2, 4],
  ["Denethor", "Denethor", M, "Humain", ["Gondor"], "Intendants", ["Aucune"], 3, 6],
  ["Faramir", "Faramir", M, "Humain", ["Gondor"], "Intendants", ["Arc", "Épée"], 3, 5],
  ["Théoden", "Théoden", M, "Humain", ["Rohan"], "Maison d'Eorl", ["Épée"], 3, 5],
  ["Éomer", "Éomer", M, "Humain", ["Rohan"], "Maison d'Eorl", ["Épée", "Lance"], 3, 5],
  ["Éowyn", "Éowyn", F, "Humain", ["Rohan"], "Maison d'Eorl", ["Épée"], 3, 5],
  ["Háma", "Háma", M, "Humain", ["Rohan"], "Aucune", ["Épée"], 3, 5],
  ["Gríma Langue-de-Serpent", "Gríma Wormtongue", M, "Humain", ["Rohan", "Isengard"], "Aucune", ["Dague"], 3, 5],
  ["Bard l'Archer", "Bard the Bowman", M, "Humain", ["Lacville"], "Lignée de Girion", ["Arc"], 3, 2],
  ["Bain", "Bain", M, "Humain", ["Lacville"], "Lignée de Girion", ["Aucune"], 3, 2],
  ["Sigrid", "Sigrid", F, "Humain", ["Lacville"], "Lignée de Girion", ["Aucune"], 3, 2],
  ["Le Maître de Lacville", "Master of Lake-town", M, "Humain", ["Lacville"], "Aucune", ["Aucune"], 3, 2],
  ["La Bouche de Sauron", "Mouth of Sauron", M, "Humain", ["Mordor"], "Aucune", ["Aucune"], 3, 6],
  // Mages
  ["Saroumane", "Saruman", M, "Maia", ["Isengard", WC], "Aucune", ["Bâton"], 0, 1],
  ["Radagast", "Radagast", M, "Maia", NONE, "Aucune", ["Bâton"], 0, 1],
  // Nains
  ["Thorin Écu-de-Chêne", "Thorin Oakenshield", M, "Nain", [TC, "Erebor"], "Lignée de Durin", ["Épée"], 3, 1],
  ["Fíli", "Fíli", M, "Nain", [TC], "Lignée de Durin", ["Épée"], 3, 1],
  ["Kíli", "Kíli", M, "Nain", [TC], "Lignée de Durin", ["Arc"], 3, 1],
  ["Balin", "Balin", M, "Nain", [TC], "Fils de Fundin", ["Épée"], 3, 1],
  ["Dwalin", "Dwalin", M, "Nain", [TC], "Fils de Fundin", ["Hache"], 3, 1],
  ["Óin", "Óin", M, "Nain", [TC], "Fils de Gróin", ["Bâton"], 3, 1],
  ["Glóin", "Glóin", M, "Nain", [TC], "Fils de Gróin", ["Hache"], 3, 1],
  ["Dori", "Dori", M, "Nain", [TC], "Frères Ri", ["Fléau"], 3, 1],
  ["Nori", "Nori", M, "Nain", [TC], "Frères Ri", ["Masse d'armes"], 3, 1],
  ["Ori", "Ori", M, "Nain", [TC], "Frères Ri", ["Fronde"], 3, 1],
  ["Bifur", "Bifur", M, "Nain", [TC], "Cousins Ur", ["Lance"], 3, 1],
  ["Bofur", "Bofur", M, "Nain", [TC], "Cousins Ur", ["Pioche"], 3, 1],
  ["Bombur", "Bombur", M, "Nain", [TC], "Cousins Ur", ["Masse d'armes"], 3, 1],
  ["Thrór", "Thrór", M, "Nain", ["Erebor"], "Lignée de Durin", ["Épée"], 3, 1],
  ["Dáin Pied-d'Acier", "Dáin Ironfoot", M, "Nain", ["Monts de Fer"], "Lignée de Durin", ["Marteau"], 3, 3],
  // Créatures
  ["Sylvebarbe", "Treebeard", M, "Ent", ["Fangorn"], "Aucune", ["Aucune"], 1, 5],
  ["Gwaihir", "Gwaihir", M, "Aigle", ["Grands Aigles"], "Aucune", ["Aucune"], "Inconnu", 1],
  ["Beorn", "Beorn", M, "Change-peau", NONE, "Aucune", ["Aucune"], 3, 2],
  ["Smaug", "Smaug", M, "Dragon", NONE, "Aucune", ["Aucune"], 3, 1],
  ["Le Balrog", "The Balrog", X, "Maia", NONE, "Aucune", ["Fouet", "Épée"], 0, 4],
  ["Arachne", "Shelob", F, "Araignée", NONE, "Aucune", ["Aucune"], 1, 6],
  // L'Ombre
  ["Sauron", "Sauron", M, "Maia", ["Mordor"], "Aucune", ["Masse d'armes"], 0, 1],
  ["Le Roi-Sorcier d'Angmar", "Witch-king of Angmar", M, "Spectre de l'Anneau", ["Mordor"], "Aucune", ["Épée", "Fléau"], 2, 1],
  ["Azog", "Azog", M, "Orque", ["Gundabad"], "Clan d'Azog", ["Masse d'armes"], 3, 1],
  ["Bolg", "Bolg", M, "Orque", ["Gundabad"], "Clan d'Azog", ["Masse d'armes"], 3, 2],
  ["Yazneg", "Yazneg", M, "Orque", ["Gundabad"], "Aucune", ["Aucune"], 3, 1],
  ["Le Grand Gobelin", "The Great Goblin", M, "Orque", ["Ville des Gobelins"], "Aucune", ["Masse d'armes"], 3, 1],
  ["Lurtz", "Lurtz", M, "Uruk-hai", ["Isengard"], "Aucune", ["Arc", "Épée"], 3, 4],
  ["Uglúk", "Uglúk", M, "Uruk-hai", ["Isengard"], "Aucune", ["Épée"], 3, 5],
  ["Grishnákh", "Grishnákh", M, "Orque", ["Mordor"], "Aucune", ["Dague"], 3, 5],
  ["Gothmog", "Gothmog", M, "Orque", ["Mordor"], "Aucune", ["Masse d'armes"], 3, 6],
];

// Portraits : image principale de la page du wiki Middle-earth Film Saga (images des films). PAGE : titre de la page quand il
// diffère du nom anglais. FILE : fichier imposé du wiki LOTR (lotr.fandom.com) quand la page n'a pas d'image tirée des films.
export const PAGE = {
  "Bard the Bowman": "Bard", "Dáin Ironfoot": "Dáin Ironfoot", "The Balrog": "Balrog",
};
export const FILE = {
  Gollum: "Gollum crouching in films.jpg",
  Tauriel: "Tauriel portrait - EmpireMag.jpg",
  Radagast: "Radagast with Eagles - BotFA.png",
  Denethor: "Lord Denethor.jpg",
  Lurtz: "Lurtz 2.jpg",
  Gothmog: "RotK - Gothmog at Pelennor.jpg",
  "The Great Goblin": "Thegreatgoblinhobbit.jpg",
  Lindir: "Lindir in The Hobbit.png",
  "Barliman Butterbur": "Barliman Butterbur.jpg",
  Déagol: "Deagol.png",
  "Gríma Wormtongue": "Grima and King Theoden - Two Towers.png",
  Nori: "Nori in the films.png",
  Háma: "Háma.jpg",
  Grishnákh: "Grishnakh.jpg",
  Uglúk: "Uglúk.jpg",
  Gwaihir: "LOTR mega-eagle.jpg",
};
