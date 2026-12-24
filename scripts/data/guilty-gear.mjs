// Guilty Gear : personnages jouables de -STRIVE- et de Xrd, plus quelques figures de l'histoire.
// Genre, race, origine, taille et affiliation : wiki Fandom « Guilty Gear » (guilty-gear.fandom.com). Taille : la plus récente.
// Arc = premier jeu où le perso est jouable ; pour ceux qui ne le sont pas, celui (ou l'anime) où il apparaît.
// Absents faute de portrait : Chimaki, Fanny.
export const franchise = "Guilty Gear";
export const columns = ["name", "gender", "race", "origin", "height", "affiliation", "arc"];
export const arcs = [
  ["Guilty Gear", "Guilty Gear"],
  ["X", "X"],
  ["XX", "XX"],
  ["Isuka", "Isuka"],
  ["2 -Overture-", "2 -Overture-"],
  ["Xrd", "Xrd"],
  ["-STRIVE-", "-STRIVE-"],
  ["Dual Rulers (anime)", "Dual Rulers (anime)"],
];
export const EN = {
  Homme: "Male", Femme: "Female", "Non-binaire": "Non-binary", Aucun: "None",
  Humain: "Human", "Homoncule": "Homunculus", "Humain artificiel": "Artificial human",
  "États-Unis": "United States", Japon: "Japan", Allemagne: "Germany", Angleterre: "England", Suisse: "Switzerland", Russie: "Russia",
  Espagne: "Spain", Chine: "China", "Corée": "Korea", Transylvanie: "Transylvania", "Brésil": "Brazil", Irlande: "Ireland", Pologne: "Poland", Australie: "Australia",
  Inconnue: "Unknown", Aucune: "None",
  "Projet Gear": "Gear Project", "Ordre sacré": "Sacred Order", "Guilde des assassins": "Assassin's Guild",
  "Bureau d'après-guerre": "Post-War Bureau", "Royaume de Chipp": "Chipp Kingdom", "Médecins sans licence": "Unlicensed Doctors Union",
  "Gouvernement américain": "U.S. Government",
};

// Illustrations officielles : [URL, puis le carré du visage : gauche, haut, côté] en pixels.
const STRIVE = "https://www.guiltygear.com/ggst/en/wordpress/wp-content/uploads/";
const ANIME = "https://www.guiltygear.com/ggstdr/en/img/chara/";
const DUSTLOOP = "https://www.dustloop.com/wiki/images/"; // icônes et illustrations des anciens jeux
const ANILIST_IMG = "https://s4.anilist.co/file/anilistcdn/character/large/";
// Site officiel de Xrd, fermé : copie de la Wayback Machine.
const xrd = (date, file) => `https://web.archive.org/web/${date}id_/http://www.ggxrd.com/rev/ac/assets/img/character/${file}`;
export const IMAGES = {
  "Sol Badguy": [`${STRIVE}2020/09/chara.png`, 320, 0, 420],
  "Ky Kiske": [`${STRIVE}2020/09/chara_kyk.png`, 249, 0, 361],
  "May": [`${STRIVE}2020/09/chara_may.png`, 356, 0, 359],
  "Axl Low": [`${STRIVE}2020/09/chara_axl.png`, 329, 0, 422],
  "Chipp Zanuff": [`${STRIVE}2020/09/chara_chp.png`, 408, 0, 398],
  "Potemkin": [`${STRIVE}2020/09/chara_pot.png`, 318, 146, 485],
  "Faust": [`${STRIVE}2020/09/chara_fau.png`, 523, 0, 347],
  "Millia Rage": [`${STRIVE}2020/09/chara_mll.png`, 388, 0, 385],
  "Zato-1": [`${STRIVE}2020/09/chara_zat.png`, 267, 245, 491],
  "Ramlethal Valentine": [`${STRIVE}2020/09/chara_ram.png`, 328, 0, 368],
  "Leo Whitefang": [`${STRIVE}2020/09/chara_leo.png`, 310, 301, 504],
  "Nagoriyuki": [`${STRIVE}2020/09/chara_nag.png`, 309, 213, 485],
  "Giovanna": [`${STRIVE}2020/09/chara_gio-1024x1934.png`, 386, 213, 445],
  "Anji Mito": [`${STRIVE}2021/03/chara_anj-1024x2051.png`, 276, 92, 472],
  "I-No": [`${STRIVE}2021/03/chara_rxx82us-1.png`, 245, 100, 490],
  "Goldlewis Dickinson": [`${STRIVE}2021/07/chara_gol-1024x2010.png`, 281, 0, 462],
  "Jack-O' Valentine": [`${STRIVE}2021/08/chara_jko-1024x1984.png`, 254, 188, 516],
  "Happy Chaos": [`${STRIVE}2021/11/chara_82nCeh3s.png`, 260, 108, 505],
  "Baiken": [`${STRIVE}2022/01/chara_sp_94gvos0f.png`, 161, 162, 445],
  "Testament": [`${STRIVE}2022/03/chara_sp_48nfusi.png`, 374, 71, 393],
  "Bridget": [`${STRIVE}2022/08/chara_38nd9nd2jd73.png`, 316, 88, 451],
  "Sin Kiske": [`${STRIVE}2022/11/chara_n5idg73diw3.png`, 277, 92, 470],
  "Bedman?": [`${STRIVE}2023/03/chara_sp_5fve3hdwci.webp`, 0, 507, 743],
  "Asuka R♯": [`${STRIVE}2023/05/chara_sp_xnNj771Auw.png`, 254, 246, 541],
  "Johnny": [`${STRIVE}2023/08/chara_sp_4ny9b-6nvi.png`, 193, 0, 524],
  "Elphelt Valentine": [`${STRIVE}2023/12/chara_sp_4nf89dcoo3.png`, 215, 45, 414],
  "A.B.A": [`${STRIVE}2024/03/chara_sp_3uf9vnso76.png`, 319, 459, 584],
  "Slayer": [`${STRIVE}2024/04/chara_sp_4tg8hdo2.png`, 145, 197, 603],
  "Dizzy": [`${STRIVE}2018/10/chara_sp-ny040fsi2.png`, 231, 473, 589],
  "Venom": [`${STRIVE}2025/03/chara_sp_adhfjha.png`, 1, 428, 546],
  "Unika": [`${STRIVE}2025/05/chara_sp_khfauiy.png`, 255, 0, 422],
  "Lucy": [`${STRIVE}2025/08/chara_sp_qokdhj.png`, 67, 380, 354],
  "Jam Kuradoberi": [`${STRIVE}2026/05/chara_sp_jam.png`, 144, 357, 507],
  "Robo-Ky": [`${STRIVE}2026/07/chara_abs.png`, 200, 415, 434],
  "Ragna the Bloodedge": [`${STRIVE}2026/12/sp_chara_ragna.png`, 276, 0, 434],
  "Raven": [xrd("20191228080911", "raven-img.png"), 190, 27, 233],
  "Answer": [xrd("20191228080929", "answer-img.png"), 145, 98, 196],
  "Kum Haehyun": [xrd("20191228080720", "kum-img.png"), 182, 57, 263],
  "Bedman": [xrd("20180712002728", "bedman-img.png"), 154, 56, 308],
  "Vernon E. Groubitz": [`${ANIME}c14_vanon_top.png`, 701, 0, 1029],
  "Nerville Hammer": [`${ANIME}c15_hammer_top.png`, 403, 0, 735],
  "Aria Hale": [`${ANILIST_IMG}b267726-kT0IeGhxbdPf.png`, 1, 9, 224],
  "That Man (Asuka R. Kreutz)": [`${ANILIST_IMG}b267727-mclQypza8BFZ.png`, 1, 9, 224],
  "Justice": [`${DUSTLOOP}1/1b/GGACR_Justice_Icon.png`, 8, 8, 240],
  "Kliff Undersn": [`${DUSTLOOP}7/7b/GGACR_Kliff_Undersn_Icon.png`, 8, 8, 240],
  "Zappa": [`${DUSTLOOP}5/51/GGACR_Zappa_Icon.png`, 8, 8, 240],
  "Order-Sol": [`${DUSTLOOP}4/46/GGACR_Order-Sol_Icon.png`, 8, 8, 240],
  "Dr. Paradigm": [`${DUSTLOOP}d/d4/GG2_Dr._Paradigm_Portrait.png`, 237, 190, 445],
  "Izuna": [`${DUSTLOOP}4/45/GG2_Izuna_Portrait.png`, 305, 6, 241],
  "Delilah": [`${STRIVE}2023/03/chara_sp_5fve3hdwci.webp#delilah`, 663, 931, 358], // même image que Bedman? : le fragment donne un autre nom de fichier
  "Valentine": [`${ANILIST_IMG}b268809-b2nc40SMvYeP.jpg`, 1, 9, 224],
};

const M = "Homme", F = "Femme", U = "Inconnue", NO = ["Aucune"];
const H = ["Humain"], G = ["Gear"], HG = ["Humain", "Gear"], VAL = ["Valentine"], VAMP = ["Vampire"], BOT = ["Robot"];
const US = "États-Unis", JP = "Japon", DE = "Allemagne", UK = "Angleterre";
const ORDER = "Ordre sacré", ILLYRIA = "Illyria", GUILD = "Guilde des assassins", BUREAU = "Bureau d'après-guerre", JELLY = "Jellyfish Pirates";
const PROJECT = "Projet Gear", MAN = "That Man", WILL = "Universal Will", GOV = "Gouvernement américain", CHIPP = "Royaume de Chipp";

export const rows = [
  ["Sol Badguy", M, G, US, 184, [PROJECT, ORDER], 1],
  ["Ky Kiske", M, HG, "France", 178, [ORDER, ILLYRIA], 1],
  ["Millia Rage", F, H, "Russie", 169, [GUILD, BUREAU], 1],
  ["May", F, H, JP, 158, [JELLY], 1],
  ["Axl Low", M, H, UK, 179, NO, 1],
  ["Chipp Zanuff", M, H, US, 183, [CHIPP], 1],
  ["Potemkin", M, H, "Zepp", 258, ["Zepp"], 1],
  ["Zato-1", M, H, "Espagne", 181, [GUILD, BUREAU], 1],
  ["Baiken", F, H, JP, 162, NO, 1],
  ["Testament", "Non-binaire", G, "Suisse", 185, [ORDER], 1],
  ["Justice", F, G, US, 232, [PROJECT], 1],
  ["Kliff Undersn", M, H, "Suisse", 148, [ORDER], 1],
  ["Faust", M, H, U, 282, ["Médecins sans licence"], 2],
  ["Johnny", M, H, US, 184, [JELLY], 2],
  ["Jam Kuradoberi", F, H, "Chine", 163, NO, 2],
  ["Anji Mito", M, H, JP, 183, NO, 2],
  ["Venom", M, H, UK, 179, [GUILD], 2],
  ["Dizzy", F, HG, U, 167, [JELLY, ILLYRIA], 2],
  ["That Man (Asuka R. Kreutz)", M, H, US, 167, [PROJECT], 2],
  ["I-No", F, H, U, 165, [MAN], 3],
  ["Slayer", M, VAMP, "Transylvanie", 185, [GUILD], 3],
  ["Bridget", F, H, UK, 158, NO, 3],
  ["Robo-Ky", M, BOT, U, 178, [BUREAU], 3],
  ["Zappa", M, H, "Australie", 180, [ILLYRIA], 3],
  ["Order-Sol", M, G, US, 182, [PROJECT, ORDER], 3],
  ["A.B.A", F, ["Homoncule"], "Frasco", 174, NO, 4],
  ["Sin Kiske", M, HG, ILLYRIA, 181, [ILLYRIA], 5],
  ["Valentine", F, VAL, "Backyard", 165, [WILL], 5],
  ["Izuna", M, ["Yokai"], "Backyard", 182, NO, 5],
  ["Dr. Paradigm", M, G, US, 115, NO, 5],
  ["Ramlethal Valentine", F, VAL, "Backyard", 167, [WILL, ILLYRIA], 6],
  ["Elphelt Valentine", F, VAL, "Backyard", 168, [WILL, ILLYRIA], 6],
  ["Leo Whitefang", M, H, DE, 196, [ORDER, ILLYRIA], 6],
  ["Bedman", M, H, U, 156, [WILL], 6],
  ["Jack-O' Valentine", F, VAL, U, 165, [MAN], 6],
  ["Raven", M, H, DE, 181, [MAN], 6],
  ["Kum Haehyun", F, H, "Corée", 246, NO, 6],
  ["Answer", M, H, U, 183, [CHIPP], 6],
  ["Aria Hale", F, H, US, U, [PROJECT], 6],
  ["Vernon E. Groubitz", M, H, US, U, [GOV], 6],
  ["Nagoriyuki", M, VAMP, "Nigeria", 205, NO, 7],
  ["Giovanna", F, H, "Brésil", 170, [GOV], 7],
  ["Goldlewis Dickinson", M, H, US, 214, [GOV], 7],
  ["Happy Chaos", M, U, "Irlande", 179, NO, 7],
  ["Bedman?", "Aucun", BOT, U, 272, U, 7],
  ["Delilah", F, H, U, 156, NO, 7],
  ["Asuka R♯", M, H, U, 167, NO, 7],
  ["Unika", F, HG, U, 167, [GOV], 7],
  ["Lucy", F, H, "Pologne", U, ["Arasaka"], 7],
  ["Ragna the Bloodedge", M, ["Humain artificiel"], U, 185, NO, 7],
  ["Nerville Hammer", M, H, US, U, [GOV], 8],
];
