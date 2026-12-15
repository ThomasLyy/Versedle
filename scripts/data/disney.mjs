// Disney : les 13 princesses officielles, plus Anna et Elsa, leurs princes charmants, leurs acolytes et le méchant de chaque film.
// Acolyte : celui du héros comme celui du méchant (Iago, Lucifer, Diablo). Tout est écrit à la main.
// Rôle « Prince charmant » : le héros amoureux, prince ou non (Aladdin, Flynn Rider, Kristoff…).
// Magie : le perso a lui-même un pouvoir magique (Elsa, les cheveux de Raiponce, le Génie, le Tapis). Être maudit ne compte pas (la Bête, Lumière).
// Couleur : celle qui ressort du perso (tenue, sinon pelage ou corps), choisie à l'œil, le portrait montre la tenue retenue (robe de bal de Belle, robe nénuphar de Tiana, Hans au couronnement).
// Région : celle où se passe le film. Film : rangé par année de sortie (tri ↑/↓).
export const franchise = "Disney";
export const columns = ["name", "gender", "role", "species", "region", "magic", "color", "arc"];
export const arcs = [
  ["Blanche-Neige et les Sept Nains (1937)", "Snow White and the Seven Dwarfs (1937)"],
  ["Cendrillon (1950)", "Cinderella (1950)"],
  ["La Belle au bois dormant (1959)", "Sleeping Beauty (1959)"],
  ["La Petite Sirène (1989)", "The Little Mermaid (1989)"],
  ["La Belle et la Bête (1991)", "Beauty and the Beast (1991)"],
  ["Aladdin (1992)", "Aladdin (1992)"],
  ["Pocahontas (1995)", "Pocahontas (1995)"],
  ["Mulan (1998)", "Mulan (1998)"],
  ["La Princesse et la Grenouille (2009)", "The Princess and the Frog (2009)"],
  ["Raiponce (2010)", "Tangled (2010)"],
  ["Rebelle (2012)", "Brave (2012)"],
  ["La Reine des neiges (2013)", "Frozen (2013)"],
  ["Vaiana (2016)", "Moana (2016)"],
  ["Raya et le Dernier Dragon (2021)", "Raya and the Last Dragon (2021)"],
];
export const EN = {
  // Noms
  "Blanche-Neige": "Snow White", Cendrillon: "Cinderella", Aurore: "Aurora", Raiponce: "Rapunzel", Vaiana: "Moana",
  "Le Prince": "The Prince", "Le Prince charmant": "Prince Charming", Philippe: "Phillip", "La Bête": "Beast", Shang: "Li Shang",
  "La Reine": "Evil Queen", "Madame de Trémaine": "Lady Tremaine", "Maléfique": "Maleficent", "Le gouverneur Ratcliffe": "Governor Ratcliffe",
  "Docteur Facilier": "Dr. Facilier", "Mère Gothel": "Mother Gothel",
  Simplet: "Dopey", "La Marraine la bonne fée": "Fairy Godmother", "Pâquerette": "Fauna", Pimprenelle: "Merryweather",
  "Sébastien": "Sebastian", Polochon: "Flounder", "Eurêka": "Scuttle", "Big Ben": "Cogsworth", "Mme Samovar": "Mrs. Potts", Zip: "Chip",
  "Le Génie": "Genie", "Le Tapis": "Magic Carpet", "Grand-mère Feuillage": "Grandmother Willow",
  // Valeurs
  Homme: "Male", Femme: "Female", Aucun: "None",
  Princesse: "Princess", "Prince charmant": "Prince Charming", Acolyte: "Sidekick", "Méchant": "Villain",
  Chat: "Cat", Corbeau: "Raven", Pieuvre: "Octopus", Perroquet: "Parrot", Ours: "Bear",
  Humain: "Human", "Sirène": "Mermaid", Nain: "Dwarf", "Fée": "Fairy", Souris: "Mouse", Cheval: "Horse", Crabe: "Crab", Poisson: "Fish",
  Mouette: "Seagull", Chien: "Dog", Chandelier: "Candelabra", Horloge: "Clock", "Théière": "Teapot", Tasse: "Teacup", "Génie": "Genie",
  Tapis: "Carpet", Singe: "Monkey", Tigre: "Tiger", "Raton laveur": "Raccoon", Colibri: "Hummingbird", Arbre: "Tree", Grillon: "Cricket",
  Luciole: "Firefly", "Caméléon": "Chameleon", "Bonhomme de neige": "Snowman", Renne: "Reindeer", "Demi-dieu": "Demigod",
  Coq: "Rooster", Cochon: "Pig", "Créature": "Creature",
  "Moyen-Orient": "Middle East", "Amérique du Nord": "North America", Asie: "Asia", "Océanie": "Oceania",
  Oui: "Yes", Non: "No",
  Blanc: "White", Gris: "Gray", Noir: "Black", Marron: "Brown", Rouge: "Red", Orange: "Orange", Jaune: "Yellow", Vert: "Green",
  Bleu: "Blue", Violet: "Purple", Rose: "Pink",
};

const M = "Homme", F = "Femme", P = "Princesse", C = "Prince charmant", A = "Acolyte", V = "Méchant", H = "Humain";
const EU = "Europe", ME = "Moyen-Orient", NA = "Amérique du Nord", AS = "Asie", OC = "Océanie", Y = "Oui", N = "Non";

export const rows = [
  // Blanche-Neige
  ["Blanche-Neige", F, P, H, EU, N, "Rouge", 1],
  ["Le Prince", M, C, H, EU, N, "Rouge", 1],
  ["Simplet", M, A, "Nain", EU, N, "Vert", 1],
  ["La Reine", F, V, H, EU, Y, "Violet", 1],
  // Cendrillon
  ["Cendrillon", F, P, H, EU, N, "Bleu", 2],
  ["Le Prince charmant", M, C, H, EU, N, "Blanc", 2],
  ["La Marraine la bonne fée", F, A, "Fée", EU, Y, "Bleu", 2],
  ["Gus", M, A, "Souris", EU, N, "Jaune", 2],
  ["Jaq", M, A, "Souris", EU, N, "Rouge", 2],
  ["Madame de Trémaine", F, V, H, EU, N, "Rouge", 2],
  ["Lucifer", M, A, "Chat", EU, N, "Gris", 2],
  // La Belle au bois dormant
  ["Aurore", F, P, H, EU, N, "Rose", 3],
  ["Philippe", M, C, H, EU, N, "Rouge", 3],
  ["Flora", F, A, "Fée", EU, Y, "Rouge", 3],
  ["Pâquerette", F, A, "Fée", EU, Y, "Vert", 3],
  ["Pimprenelle", F, A, "Fée", EU, Y, "Bleu", 3],
  ["Samson", M, A, "Cheval", EU, N, "Blanc", 3],
  ["Maléfique", F, V, "Fée", EU, Y, "Noir", 3],
  ["Diablo", M, A, "Corbeau", EU, N, "Noir", 3],
  // La Petite Sirène
  ["Ariel", F, P, "Sirène", EU, N, "Vert", 4],
  ["Eric", M, C, H, EU, N, "Blanc", 4],
  ["Sébastien", M, A, "Crabe", EU, N, "Rouge", 4],
  ["Polochon", M, A, "Poisson", EU, N, "Jaune", 4],
  ["Eurêka", M, A, "Mouette", EU, N, "Blanc", 4],
  ["Max", M, A, "Chien", EU, N, "Blanc", 4],
  ["Ursula", F, V, "Pieuvre", EU, Y, "Violet", 4],
  // La Belle et la Bête
  ["Belle", F, P, H, EU, N, "Jaune", 5],
  ["La Bête", M, C, H, EU, N, "Marron", 5],
  ["Lumière", M, A, "Chandelier", EU, N, "Jaune", 5],
  ["Big Ben", M, A, "Horloge", EU, N, "Marron", 5],
  ["Mme Samovar", F, A, "Théière", EU, N, "Blanc", 5],
  ["Zip", M, A, "Tasse", EU, N, "Blanc", 5],
  ["Gaston", M, V, H, EU, N, "Rouge", 5],
  ["LeFou", M, A, H, EU, N, "Marron", 5],
  // Aladdin
  ["Jasmine", F, P, H, ME, N, "Bleu", 6],
  ["Aladdin", M, C, H, ME, N, "Violet", 6],
  ["Le Génie", M, A, "Génie", ME, Y, "Bleu", 6],
  ["Le Tapis", "Aucun", A, "Tapis", ME, Y, "Violet", 6],
  ["Abu", M, A, "Singe", ME, N, "Marron", 6],
  ["Rajah", M, A, "Tigre", ME, N, "Orange", 6],
  ["Jafar", M, V, H, ME, Y, "Noir", 6],
  ["Iago", M, A, "Perroquet", ME, N, "Rouge", 6],
  // Pocahontas
  ["Pocahontas", F, P, H, NA, N, "Marron", 7],
  ["John Smith", M, C, H, NA, N, "Bleu", 7],
  ["Meeko", M, A, "Raton laveur", NA, N, "Gris", 7],
  ["Flit", M, A, "Colibri", NA, N, "Vert", 7],
  ["Grand-mère Feuillage", F, A, "Arbre", NA, Y, "Vert", 7],
  ["Le gouverneur Ratcliffe", M, V, H, NA, N, "Violet", 7],
  // Mulan
  ["Mulan", F, P, H, AS, N, ["Rouge", "Bleu"], 8],
  ["Shang", M, C, H, AS, N, "Rouge", 8],
  ["Mushu", M, A, "Dragon", AS, Y, "Rouge", 8],
  ["Cri-Kee", M, A, "Grillon", AS, N, "Violet", 8],
  ["Khan", M, A, "Cheval", AS, N, "Noir", 8],
  ["Shan Yu", M, V, H, AS, N, "Gris", 8],
  // La Princesse et la Grenouille
  ["Tiana", F, P, H, NA, N, "Vert", 9],
  ["Naveen", M, C, H, NA, N, "Marron", 9],
  ["Louis", M, A, "Alligator", NA, N, "Vert", 9],
  ["Ray", M, A, "Luciole", NA, N, "Jaune", 9],
  ["Mama Odie", F, A, H, NA, Y, "Blanc", 9],
  ["Docteur Facilier", M, V, H, NA, Y, "Violet", 9],
  // Raiponce
  ["Raiponce", F, P, H, EU, Y, "Violet", 10],
  ["Flynn Rider", M, C, H, EU, N, "Bleu", 10],
  ["Pascal", M, A, "Caméléon", EU, N, "Vert", 10],
  ["Maximus", M, A, "Cheval", EU, N, "Blanc", 10],
  ["Mère Gothel", F, V, H, EU, N, "Rouge", 10],
  // Rebelle
  ["Merida", F, P, H, EU, N, "Vert", 11],
  ["Angus", M, A, "Cheval", EU, N, "Noir", 11],
  ["Mor'du", M, V, "Ours", EU, N, "Noir", 11],
  // La Reine des neiges
  ["Anna", F, P, H, EU, N, "Vert", 12],
  ["Elsa", F, P, H, EU, Y, "Bleu", 12],
  ["Kristoff", M, C, H, EU, N, "Bleu", 12],
  ["Olaf", M, A, "Bonhomme de neige", EU, N, "Blanc", 12],
  ["Sven", M, A, "Renne", EU, N, "Marron", 12],
  ["Hans", M, V, H, EU, N, "Blanc", 12],
  // Vaiana
  ["Vaiana", F, P, H, OC, N, "Rouge", 13],
  ["Maui", M, A, "Demi-dieu", OC, Y, "Marron", 13],
  ["Heihei", M, A, "Coq", OC, N, "Rouge", 13],
  ["Pua", M, A, "Cochon", OC, N, "Rose", 13],
  ["Tamatoa", M, V, "Crabe", OC, N, "Violet", 13],
  // Raya et le Dernier Dragon
  ["Raya", F, P, H, AS, N, "Marron", 14],
  ["Sisu", F, A, "Dragon", AS, Y, "Bleu", 14],
  ["Tuk Tuk", M, A, "Créature", AS, N, "Marron", 14],
  ["Namaari", F, V, H, AS, N, "Blanc", 14],
];

// Portraits : fichiers du wiki Disney (Fandom), « Profile - … » le plus souvent.
export const IMAGE_WIKI = "https://disney.fandom.com/api.php";
const WIKI = "https://static.wikia.nocookie.net/disney/images/";
const FAIRIES = `${WIKI}e/ea/Profile_-_Three_Good_Faries.png/revision/latest?cb=20230315175347`;
const MICE = `${WIKI}d/d1/Profile_-_Jaq_and_Gus.jpeg/revision/latest?cb=20251026100411`;
// Image de groupe ou capture d'écran : [URL, puis le carré du visage : gauche, haut, côté] en pixels.
// « &jaq », « &flora »… : le fichier local est nommé d'après l'URL, une même image recadrée deux fois doit avoir deux URL.
export const IMAGES = {
  "Snow White": "Profile - Snow White.jpeg", "The Prince": "Profile - The Prince.png", Dopey: "Profile - Dopey.png",
  Cinderella: "Profile - Cinderella.jpeg", "Prince Charming": "Profile - Prince Charming.png", "Fairy Godmother": "Profile - Fairy Godmother.jpeg",
  Jaq: [`${MICE}&jaq`, 0, 115, 1160], Gus: [`${MICE}&gus`, 1305, 140, 1270],
  Aurora: "Profile - Aurora.jpeg", Phillip: "Profile - Prince Phillip.png",
  Flora: [`${FAIRIES}&flora`, 1430, 240, 520], Fauna: [`${FAIRIES}&fauna`, 800, 300, 560], Merryweather: [`${FAIRIES}&merryweather`, 300, 520, 560],
  Samson: [`${WIKI}0/09/Samson_Sleepingbeauty.jpg/revision/latest?cb=20140713075032`, 12, 25, 330],
  Ariel: "Profile - Ariel.jpg", Eric: "Profile - Prince Eric.jpeg", Sebastian: "Profile - Sebastian.jpeg", Flounder: "Profile - Flounder.jpeg",
  Scuttle: "Profile - Scuttle.png", Max: "Profile - Max (Little Mermaid).jpg",
  Belle: [`${WIKI}b/b5/Belle_Ballgown.jpg/revision/latest?cb=20260411123540`, 760, 211, 970], Beast: "Profile - Beast.jpeg", "Lumière": "Profile - Lumiere.jpeg", Cogsworth: "Profile - Cogsworth.png",
  "Mrs. Potts": "Profile - Mrs. Potts.jpeg", Chip: "Profile - Chip.png",
  Jasmine: "Profile - Jasmine.jpeg", Aladdin: "Profile - Aladdin.png", Genie: "Profile - Genie.jpeg", "Magic Carpet": "Magic Carpet Promo.jpg",
  Abu: "Profile - Abu.png", Rajah: "Profile - Rajah.jpeg",
  Pocahontas: "Profile - Pocahontas.jpeg", "John Smith": "Profile - John Smith.png", Meeko: "Meeko (Pocahontas).jpg", Flit: "Flit.jpg",
  "Grandmother Willow": [`${WIKI}d/dc/Pocahontas-disneyscreencaps.com-1801.jpg/revision/latest?cb=20141231000651`, 820, 180, 680],
  Mulan: "Profile - Mulan.jpeg", "Li Shang": "Profile - Shang.jpeg", Mushu: "Profile - Mushu.jpeg", "Cri-Kee": "Profile Cri-Kee.png",
  Khan: "Khan Mulan.jpeg",
  Tiana: [`${WIKI}5/52/Disney_Princess_Tiana_2015.png/revision/latest?cb=20150621095945`, 90, 20, 400], Naveen: "Profile - Prince Naveen.jpeg", Louis: "Profile - Louis the alligator.jpeg", Ray: "Profile - Ray.jpeg",
  "Mama Odie": "Profile - Mama Odie.jpeg",
  Rapunzel: "Profile - Rapunzel.jpeg", "Flynn Rider": "Profile - Flynn Rider.jpeg", Pascal: "Profile - Pascal.png", Maximus: "Profile - Maximus.jpeg",
  Merida: "Profile - Merida.jpeg", Angus: [`${WIKI}2/21/Angus-Brave.png/revision/latest?cb=20131111054017`, 0, 0, 650],
  Anna: "Profile - Anna.jpeg", Elsa: "Profile - Elsa.jpeg", Kristoff: "Profile - Kristoff.jpeg", Olaf: "Profile - Olaf.jpeg", Sven: "Profile - Sven.jpeg",
  Moana: "Profile - Moana.png", Maui: "Profile - Maui.jpeg", Heihei: "Profile - Heihei.jpeg", Pua: "Profile - Pua.jpeg",
  "Evil Queen": "Profile - The Evil Queen.jpeg", "Lady Tremaine": "Profile - Lady Tremaine.jpeg", Lucifer: "Profile - Lucifer.jpeg",
  Maleficent: "Profile - Maleficent.jpeg", Diablo: "Diablo.png", Ursula: "Profile - Ursula.jpeg", Gaston: "Profile - Gaston.jpeg",
  LeFou: "Profile - LeFou.jpeg", Jafar: "Profile - Jafar.jpeg", Iago: "Profile - Iago.jpeg", "Governor Ratcliffe": "Profile - Governor Ratcliffe.png",
  "Shan Yu": "Profile - Shan Yu.jpeg", "Dr. Facilier": "Profile - Dr. Facilier.jpeg", "Mother Gothel": "Profile - Mother Gothel.jpeg",
  "Mor'du": "Mordu.jpg", Hans: [`${WIKI}0/0b/Hans_DHBM.png/revision/latest?cb=20260130150446`, 120, 0, 260], Tamatoa: "Profile - Tamatoa.jpeg", Namaari: "Profile - Namaari.png",
  Raya: "Profile - Raya.jpg", Sisu: "Profile - Sisu.jpeg", "Tuk Tuk": "Profile — Tuk Tuk.jpeg",
};
