// Tekken : combattants jouables des épisodes 1 à 8, invités compris. Les Tag Tournament ne comptent pas.
// Espèce, origine, style, taille : wiki Fandom « Tekken » (texte lu par l'API). Taille : la plus récente ; « Inconnue » = absente du wiki.
// Style regroupé en familles (Mishima, Kyokushin et freestyle = Karaté ; Baji quan, Wing chun… = Kung-fu).
// Arc = premier Tekken où le perso est jouable (Dark Resurrection = 5, Bloodline Rebellion = 6, Fated Retribution = 7).
// King, Kuma et Armor King : une seule fiche chacun, le successeur reprend le masque et le nom.
// Absents faute de portrait : Roger, Josie Rizal, Katarina Alves, Gigas, Lucky Chloe, Master Raven, Gon.
export const franchise = "Tekken";
export const columns = ["name", "gender", "species", "origin", "style", "height", "arc"];
export const arcs = [
  ["Tekken", "Tekken"], ["Tekken 2", "Tekken 2"], ["Tekken 3", "Tekken 3"], ["Tekken 4", "Tekken 4"],
  ["Tekken 5", "Tekken 5"], ["Tekken 6", "Tekken 6"], ["Tekken 7", "Tekken 7"], ["Tekken 8", "Tekken 8"],
];
export const EN = {
  Homme: "Male", Femme: "Female", Aucun: "None", Inconnu: "Unknown", Inconnue: "Unknown",
  Humain: "Human", "Démon": "Demon", "Androïde": "Android", Ours: "Bear", Kangourou: "Kangaroo", Dinosaure: "Dinosaur",
  "Pantin de bois": "Wooden dummy", Extraterrestre: "Alien", Ange: "Angel",
  Japon: "Japan", "États-Unis": "United States", "Corée du Sud": "South Korea", Chine: "China", Russie: "Russia", Irlande: "Ireland",
  "Brésil": "Brazil", Mexique: "Mexico", Australie: "Australia", "Royaume-Uni": "United Kingdom", Allemagne: "Germany", Espagne: "Spain",
  "Suède": "Sweden", Italie: "Italy", Pologne: "Poland", "Thaïlande": "Thailand", "Arabie saoudite": "Saudi Arabia", "Pérou": "Peru",
  "Karaté": "Karate", "Aïki-jujutsu": "Aiki-jujutsu", Boxe: "Boxing", "Muay-thaï": "Muay Thai", Lutte: "Wrestling", "Style Kazama": "Kazama style",
  "Art de l'assassinat": "Assassination arts", "Combat militaire": "Military combat", "Force brute": "Brute force", Bagarre: "Brawling",
  Exorcisme: "Exorcism", "Mimétisme": "Mimicry", Autodidacte: "Self-taught", Propulseurs: "Thrusters", "Armes et magie": "Weapons and magic",
};

// Images : wiki Wavu (icônes de Tekken 8, sinon de Tag Tournament 2), puis le site de Bandai Namco pour les invités de Tekken 7.
export const IMAGE_WIKI = "https://wavu.wiki/w/api.php";
const T7 = "https://p325k7wa.twic.pics/high/tekken/tekken-7/05-dlc/";
export const IMAGES = {
  ...Object.fromEntries(
    ["Alisa", "Anna", "Asuka", "Azucena", "Bryan", "Claudio", "Clive", "Dragunov", "Eddy", "Feng", "Heihachi", "Hwoarang", "Jin", "Jun", "Kazuya",
      "King", "Kuma", "Lars", "Lee", "Leo", "Leroy", "Lidia", "Lili", "Nina", "Panda", "Paul", "Raven", "Reina", "Shaheen", "Steve", "Victor",
      "Xiaoyu", "Yoshimitsu", "Zafina", "Bob"].map((n) => [n, `${n}T8.png`]),
  ),
  "Armor King": "Armor_KingT8.png", "Devil Jin": "Devil_JinT8.png", "Jack": "Jack-8T8.png", "Marshall Law": "LawT8.png",
  "Miary Zo": "Miary_ZoT8.png", "Kunimitsu II": "KunimitsuT8.png", "Fahkumram": "Fahkumram.portrait.png",
  ...Object.fromEntries(
    ["Alex", "Angel", "Baek", "Bruce", "Christie", "Combot", "Ganryu", "Jinpachi", "Kunimitsu", "Lei", "Marduk", "Michelle", "Miguel",
      "Miharu", "Mokujin", "Wang"].map((n) => [n, `${n}TTT2.png`]),
  ),
  "Ogre": "AncientOgreTTT2.png", "True Ogre": "TrueOgreTTT2.png", "Forest Law": "ForestLawTTT2.png", "Prototype Jack": "PrototypeJackTTT2.png",
  "Roger Jr.": "RogerJrTTT2.png", "Dr. Bosconovitch": "DrBosconovitchTTT2.png", "Tiger Jackson": "TigerTTT2.png",
  "Akuma": ["https://wiki.supercombo.gg/images/2/26/SSFIV-Akuma_Face.jpg", 0, 0, 100], // wiki SuperCombo, portrait de Street Fighter IV
  "Eliza": [`${T7}tk7_eliza.jpg`, 165, 0, 170],
  "Geese Howard": [`${T7}tk7_geese.jpg`, 170, 0, 170],
  "Noctis": [`${T7}tk7_noctis.jpg`, 171, 5, 140],
  "Julia": [`${T7}tk7_julia.jpg`, 140, 30, 180],
  "Negan": [`${T7}tk7_negan.jpg`, 160, 5, 180],
};
export const ANILIST = { "Kazumi": "Kazumi Mishima" };

const M = "Homme", F = "Femme", U = "Inconnue";
const H = ["Humain"], HD = ["Humain", "Démon"], D = ["Démon"], ROBOT = ["Robot"];
const JP = "Japon", US = "États-Unis", CN = "Chine", RU = "Russie";
const KARATE = "Karaté", KUNGFU = "Kung-fu", JKD = "Jeet kune do", LUTTE = "Lutte", KILL = "Art de l'assassinat", CQC = "Combat militaire", KUMA = "Kuma Shinken";

export const rows = [
  ["Heihachi", M, H, JP, KARATE, 179, 1],
  ["Kazuya", M, HD, JP, KARATE, 181, 1],
  ["Paul", M, H, US, "Judo", 187, 1],
  ["Marshall Law", M, H, US, JKD, 179, 1],
  ["Nina", F, H, "Irlande", KILL, 168, 1],
  ["Yoshimitsu", M, ["Humain", "Cyborg"], JP, "Ninjutsu", 178, 1],
  ["King", M, H, "Mexique", LUTTE, 200, 1],
  ["Armor King", M, H, U, LUTTE, 195, 1],
  ["Jack", M, ROBOT, RU, "Force brute", 225, 1],
  ["Prototype Jack", M, ROBOT, RU, "Force brute", 235, 1],
  ["Michelle", F, H, US, KUNGFU, 163, 1],
  ["Kunimitsu", F, H, JP, "Ninjutsu", 173, 1],
  ["Anna", F, H, "Irlande", KILL, 165, 1],
  ["Lee", M, H, JP, KARATE, 178, 1],
  ["Ganryu", M, H, JP, "Sumo", 189, 1],
  ["Kuma", M, ["Ours"], JP, KUMA, 280, 1],
  ["Wang", M, H, CN, KUNGFU, 165, 1],
  ["Jun", F, H, JP, "Style Kazama", 170, 2],
  ["Lei", M, H, CN, KUNGFU, 175, 2],
  ["Baek", M, H, "Corée du Sud", "Taekwondo", 180, 2],
  ["Bruce", M, H, US, "Muay-thaï", 190, 2],
  ["Alex", M, ["Dinosaure"], U, LUTTE, 155, 2],
  ["Angel", "Aucun", ["Ange"], U, KARATE, U, 2],
  ["Jin", M, HD, JP, KARATE, 183, 3],
  ["Xiaoyu", F, H, CN, KUNGFU, 159, 3],
  ["Hwoarang", M, H, "Corée du Sud", "Taekwondo", 184, 3],
  ["Eddy", M, H, "Brésil", "Capoeira", 188, 3],
  ["Tiger Jackson", M, H, U, "Capoeira", U, 3],
  ["Forest Law", M, H, US, JKD, 177, 3],
  ["Julia", F, H, US, KUNGFU, 165, 3],
  ["Bryan", M, ["Cyborg"], US, "Kickboxing", 186, 3],
  ["Panda", F, ["Panda"], CN, KUMA, 277, 3],
  ["Mokujin", "Aucun", ["Pantin de bois"], JP, "Mimétisme", 178, 3],
  ["Ogre", "Inconnu", ["Extraterrestre"], U, "Inconnu", 195, 3],
  ["True Ogre", "Inconnu", ["Démon", "Extraterrestre"], U, "Inconnu", U, 3],
  ["Dr. Bosconovitch", M, H, RU, "Autodidacte", U, 3],
  ["Steve", M, H, "Royaume-Uni", "Boxe", 184, 4],
  ["Christie", F, H, "Brésil", "Capoeira", U, 4],
  ["Marduk", M, H, "Australie", "MMA", U, 4],
  ["Miharu", F, H, JP, KUNGFU, U, 4],
  ["Combot", "Aucun", ROBOT, U, "Mimétisme", U, 4],
  ["Asuka", F, H, JP, "Style Kazama", 167, 5],
  ["Feng", M, H, CN, KUNGFU, 190, 5],
  ["Raven", M, H, U, "Ninjutsu", 184, 5],
  ["Devil Jin", M, D, U, KARATE, U, 5],
  ["Jinpachi", M, H, JP, KARATE, U, 5],
  ["Roger Jr.", M, ["Kangourou"], U, LUTTE, 44, 5],
  ["Lili", F, H, "Monaco", "Autodidacte", 180, 5],
  ["Dragunov", M, H, RU, "Sambo", 192, 5],
  ["Leo", "Inconnu", H, "Allemagne", KUNGFU, 178, 6],
  ["Zafina", F, H, U, KILL, 169, 6],
  ["Miguel", M, H, "Espagne", "Bagarre", U, 6],
  ["Bob", M, H, US, KARATE, 190, 6],
  ["Alisa", F, ["Androïde"], RU, "Propulseurs", 165, 6],
  ["Lars", M, H, "Suède", KARATE, 180, 6],
  ["Kazumi", F, HD, JP, KARATE, U, 7],
  ["Claudio", M, H, "Italie", "Exorcisme", 180, 7],
  ["Shaheen", M, H, "Arabie saoudite", CQC, 185, 7],
  ["Akuma", M, HD, JP, KILL, 178, 7],
  ["Eliza", F, ["Vampire"], U, "Inconnu", U, 7],
  ["Geese Howard", M, H, US, "Aïki-jujutsu", 183, 7],
  ["Noctis", M, H, "Lucis", "Armes et magie", 176, 7],
  ["Negan", M, H, US, "Bagarre", U, 7],
  ["Leroy", M, H, US, KUNGFU, 187, 7],
  ["Fahkumram", M, H, "Thaïlande", "Muay-thaï", 227, 7],
  ["Kunimitsu II", F, H, JP, "Ninjutsu", 156, 7],
  ["Lidia", F, H, "Pologne", KARATE, 177, 7],
  ["Reina", F, HD, U, KARATE, 162, 8],
  ["Azucena", F, H, "Pérou", "MMA", 171, 8],
  ["Victor", M, H, "France", CQC, 188, 8],
  ["Clive", M, H, "Rosaria", "Armes et magie", 183, 8],
  ["Miary Zo", F, H, "Madagascar", "Moraingy", 158, 8],
];
