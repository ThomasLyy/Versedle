import type { GameDef } from "@/lib/game";
import arknights from "./arknights/characters.json";
import arknightsSchedule from "./arknights/schedule.json";
import azurlane from "./azurlane/characters.json";
import azurlaneSchedule from "./azurlane/schedule.json";
import bleach from "./bleach/characters.json";
import bleachSchedule from "./bleach/schedule.json";
import dokkan from "./dokkan/characters.json";
import dokkanSchedule from "./dokkan/schedule.json";
import dragonBall from "./dragon-ball/characters.json";
import dragonBallSchedule from "./dragon-ball/schedule.json";
import fairyTail from "./fairy-tail/characters.json";
import fairyTailSchedule from "./fairy-tail/schedule.json";
import ffbe from "./ffbe/characters.json";
import ffbeSchedule from "./ffbe/schedule.json";
import fgo from "./fgo/characters.json";
import fgoSchedule from "./fgo/schedule.json";
import genshin from "./genshin/characters.json";
import genshinSchedule from "./genshin/schedule.json";
import gfl from "./gfl/characters.json";
import gflSchedule from "./gfl/schedule.json";
import hi3 from "./hi3/characters.json";
import hi3Schedule from "./hi3/schedule.json";
import hsr from "./hsr/characters.json";
import hsrSchedule from "./hsr/schedule.json";
import jojo from "./jojo/characters.json";
import jojoSchedule from "./jojo/schedule.json";
import mha from "./my-hero-academia/characters.json";
import mhaSchedule from "./my-hero-academia/schedule.json";
import naruto from "./naruto/characters.json";
import narutoSchedule from "./naruto/schedule.json";
import nikke from "./nikke/characters.json";
import nikkeSchedule from "./nikke/schedule.json";
import onePiece from "./one-piece/characters.json";
import onePieceSchedule from "./one-piece/schedule.json";
import pgr from "./pgr/characters.json";
import pgrSchedule from "./pgr/schedule.json";
import pokemon from "./pokemon/characters.json";
import pokemonSchedule from "./pokemon/schedule.json";
import raid from "./raid/characters.json";
import raidSchedule from "./raid/schedule.json";
import summonerswar from "./summonerswar/characters.json";
import summonerswarSchedule from "./summonerswar/schedule.json";
import umamusume from "./umamusume/characters.json";
import umamusumeSchedule from "./umamusume/schedule.json";
import wuwa from "./wuwa/characters.json";
import wuwaSchedule from "./wuwa/schedule.json";
import zzz from "./zzz/characters.json";
import zzzSchedule from "./zzz/schedule.json";

const exact = (key: string, fr: string, en: string) => ({ key, label: { fr, en }, kind: "exact" }) as const;
const RARITY = { key: "rarity", label: { fr: "Rareté", en: "Rarity" }, kind: "ordered", unit: "★" } as const;
const GENDER = { key: "gender", label: { fr: "Genre", en: "Gender" }, kind: "exact" } as const;
const BODY = { key: "body", label: { fr: "Modèle", en: "Model" }, kind: "exact" } as const;
const ELEMENT = { key: "element", label: { fr: "Élément", en: "Element" }, kind: "exact" } as const;
const WEAPON = { key: "weapon", label: { fr: "Arme", en: "Weapon" }, kind: "exact" } as const;
const FACTION = { key: "faction", label: { fr: "Faction", en: "Faction" }, kind: "exact" } as const;
// "6.0 (Luna I)" se trie comme 6.0 (comparaison numérique des chaînes).
const PATCH = { key: "patch", label: { fr: "Patch", en: "Patch" }, kind: "ordered" } as const;
const PLAYABLE = { fr: "Trouve le personnage jouable du jour.", en: "Find today's playable character." };
const CLASS = { key: "class", label: { fr: "Classe", en: "Class" }, kind: "exact" } as const;
const ROLE = { key: "role", label: { fr: "Rôle", en: "Role" }, kind: "exact" } as const;
const TYPE = { key: "type", label: { fr: "Type", en: "Type" }, kind: "exact" } as const;
const RANK = { key: "rank", label: { fr: "Rang", en: "Rank" }, kind: "exact" } as const;
const HEIGHT = { key: "height", label: { fr: "Taille", en: "Height" }, kind: "ordered", unit: "cm" } as const;
const RELEASE = { key: "release", label: { fr: "Sortie", en: "Release" }, kind: "ordered" } as const;
const find = (fr: string, en: string) => ({ fr: `Trouve ${fr} du jour.`, en: `Find today's ${en}.` });

// Jeux prêts mais retirés du site : trop de portraits manquants (Dokkan, Nikke, FFBE, Raid) ou à remplacer (Bleach).
// Les retirer d'ici pour les remettre en ligne.
const HIDDEN = new Set(["dokkan", "bleach", "nikke", "ffbe", "raid"]);

// Ajouter un univers = un dossier avec characters.json (scripts/fetch-*.mjs) + une entrée ici (CONTRIBUTING.md).
const all: GameDef[] = [
  {
    slug: "pokemon",
    categories: ["video-game", "anime-manga"],
    accent: "#f2584a",
    featured: ["Pikachu", "Charizard", "Mewtwo", "Gengar", "Lucario"],
    title: "Pokémon",
    description: {
      fr: "Trouve le Pokémon du jour parmi les 1025 des 9 générations, leurs Méga-Évolutions et formes régionales.",
      en: "Find today's Pokémon among all 1025 from 9 generations, plus Mega Evolutions and regional forms.",
    },
    attributes: [
      { key: "type1", label: { fr: "Type 1", en: "Type 1" }, kind: "exact" },
      { key: "type2", label: { fr: "Type 2", en: "Type 2" }, kind: "exact" },
      { key: "generation", label: { fr: "Génération", en: "Generation" }, kind: "ordered" },
      { key: "color", label: { fr: "Couleur", en: "Color" }, kind: "exact" },
      { key: "eggGroups", label: { fr: "Groupes d'œufs", en: "Egg groups" }, kind: "exact" },
      { key: "stage", label: { fr: "Stade d'évolution", en: "Evolution stage" }, kind: "ordered" },
      { key: "height", label: { fr: "Taille", en: "Height" }, kind: "ordered", unit: "m" },
      { key: "weight", label: { fr: "Poids", en: "Weight" }, kind: "ordered", unit: "kg" },
    ],
    characters: pokemon,
    schedule: pokemonSchedule,
  },
  {
    slug: "naruto",
    categories: ["anime-manga"],
    accent: "#ff8c42",
    featured: ["Naruto Uzumaki", "Sasuke Uchiha", "Kakashi Hatake", "Itachi Uchiha", "Gaara"],
    title: "Naruto",
    description: {
      fr: "Trouve le ninja du jour parmi les personnages importants de Naruto et Shippuden.",
      en: "Find today's ninja among the main characters of Naruto and Shippuden.",
    },
    attributes: [
      exact("gender", "Genre", "Gender"),
      exact("village", "Village", "Village"),
      exact("clan", "Clan", "Clan"),
      { key: "rank", label: { fr: "Rang", en: "Rank" }, kind: "ordered" },
      exact("affiliations", "Affiliations", "Affiliations"),
      exact("kekkeiGenkai", "Kekkei genkai", "Kekkei genkai"),
      exact("natures", "Natures de chakra", "Chakra natures"),
      // « arc » (1re apparition) reste dans les données, retiré du jeu pour l'instant.
    ],
    characters: naruto,
    schedule: narutoSchedule,
  },
  {
    slug: "one-piece",
    categories: ["anime-manga"],
    accent: "#ffd43b",
    featured: ["Monkey D. Luffy", "Roronoa Zoro", "Nami", "Shanks", "Trafalgar Law"],
    title: "One Piece",
    description: {
      fr: "Trouve le pirate (ou le Marine) du jour parmi les personnages importants de One Piece.",
      en: "Find today's pirate (or Marine) among the main characters of One Piece.",
    },
    attributes: [
      exact("gender", "Genre", "Gender"),
      exact("species", "Espèce", "Species"),
      exact("affiliation", "Affiliation", "Affiliation"),
      exact("devilFruit", "Fruit du démon", "Devil Fruit"),
      exact("haki", "Haki", "Haki"),
      exact("sea", "Mer d'origine", "Origin"),
      { key: "bounty", label: { fr: "Prime", en: "Bounty" }, kind: "ordered", unit: "฿" },
      { key: "height", label: { fr: "Taille", en: "Height" }, kind: "ordered", unit: "cm" },
      { key: "arc", label: { fr: "1re apparition", en: "Debut" }, kind: "ordered" },
    ],
    characters: onePiece,
    schedule: onePieceSchedule,
  },
  // Dragon Ball, JoJo, MHA et Fairy Tail : catégories et valeurs à faire confirmer par des connaisseurs (TODO.md).
  {
    slug: "dragon-ball",
    categories: ["anime-manga"],
    accent: "#ff922b",
    featured: ["Goku", "Vegeta", "Frieza", "Cell", "Piccolo"],
    title: "Dragon Ball Z · GT · Super",
    description: {
      fr: "Dragon Ball Z, GT et Super : trouve le personnage du jour, forme comprise (Super Saiyan, Forme finale, Cell parfait…).",
      en: "Dragon Ball Z, GT and Super: find today's character, form included (Super Saiyan, Final Form, Perfect Cell…).",
    },
    attributes: [
      exact("gender", "Genre", "Gender"),
      exact("race", "Race", "Race"),
      exact("affiliation", "Affiliation", "Affiliation"),
      exact("universe", "Univers", "Universe"),
      { key: "age", label: { fr: "Âge", en: "Age" }, kind: "ordered" },
      { key: "stage", label: { fr: "Stade de transformation", en: "Transformation stage" }, kind: "ordered" },
      { key: "arc", label: { fr: "1re apparition", en: "Debut" }, kind: "ordered" },
    ],
    characters: dragonBall as GameDef["characters"], // Kami, Shu et Super C-17 sans portrait, cf. dokkan
    schedule: dragonBallSchedule,
  },
  {
    slug: "jojo",
    categories: ["anime-manga"],
    accent: "#c792ea",
    featured: ["Jotaro Kujo", "Giorno Giovanna", "Josuke Higashikata", "Jonathan Joestar", "Dio Brando"],
    title: "JoJo's Bizarre Adventure",
    description: {
      fr: "Trouve le personnage JoJo du jour, de Phantom Blood à JoJolion.",
      en: "Find today's JoJo character, from Phantom Blood to JoJolion.",
    },
    attributes: [
      exact("gender", "Genre", "Gender"),
      { key: "arc", label: { fr: "Partie", en: "Part" }, kind: "ordered" },
      exact("nationality", "Nationalité", "Nationality"),
      exact("power", "Pouvoir", "Power"),
      exact("standType", "Type de Stand", "Stand type"),
      exact("side", "Camp", "Side"),
    ],
    characters: jojo,
    schedule: jojoSchedule,
  },
  {
    slug: "my-hero-academia",
    categories: ["anime-manga"],
    accent: "#4ade80",
    featured: ["Izuku Midoriya", "Katsuki Bakugo", "Shoto Todoroki", "All Might", "Ochaco Uraraka"],
    title: "My Hero Academia",
    description: {
      fr: "Trouve le héros (ou le vilain) du jour parmi les élèves de Yuei, les pros et la Ligue des Vilains.",
      en: "Find today's hero (or villain) among U.A. students, pros and the League of Villains.",
    },
    attributes: [
      exact("gender", "Genre", "Gender"),
      exact("status", "Statut", "Status"),
      exact("affiliation", "Affiliation", "Affiliation"),
      exact("quirkType", "Type d'Alter", "Quirk type"),
      { key: "height", label: { fr: "Taille", en: "Height" }, kind: "ordered", unit: "cm" },
      { key: "arc", label: { fr: "1re apparition", en: "Debut" }, kind: "ordered" },
    ],
    characters: mha,
    schedule: mhaSchedule,
  },
  {
    slug: "fairy-tail",
    categories: ["anime-manga"],
    accent: "#ff6b8b",
    featured: ["Natsu Dragneel", "Lucy Heartfilia", "Erza Scarlet", "Gray Fullbuster", "Happy"],
    title: "Fairy Tail",
    description: {
      fr: "Trouve le mage du jour : Fairy Tail, guildes rivales, Tartaros et l'Empire d'Alvarez.",
      en: "Find today's mage: Fairy Tail, rival guilds, Tartaros and the Alvarez Empire.",
    },
    attributes: [
      exact("gender", "Genre", "Gender"),
      exact("race", "Race", "Race"),
      exact("guild", "Guilde", "Guild"),
      exact("magic", "Type de magie", "Magic type"),
      exact("sClass", "Rang S", "S-Class"),
      { key: "arc", label: { fr: "1re apparition", en: "Debut" }, kind: "ordered" },
    ],
    characters: fairyTail,
    schedule: fairyTailSchedule,
  },
  {
    slug: "bleach",
    categories: ["anime-manga"],
    accent: "#8ec5ff",
    featured: ["Ichigo Kurosaki", "Rukia Kuchiki", "Byakuya Kuchiki", "Sosuke Aizen", "Kenpachi Zaraki"],
    title: "Bleach",
    description: {
      fr: "Trouve le personnage Bleach du jour : Shinigami, Arrancar, Quincy et compagnie.",
      en: "Find today's Bleach character: Soul Reapers, Arrancar, Quincies and more.",
    },
    attributes: [
      exact("gender", "Genre", "Gender"),
      exact("species", "Espèce", "Species"),
      exact("affiliation", "Affiliation", "Affiliation"),
      exact("rank", "Rang", "Rank"),
      exact("division", "Division", "Division"),
      exact("bankai", "Bankai", "Bankai"),
      { key: "arc", label: { fr: "1re apparition", en: "Debut" }, kind: "ordered" },
    ],
    characters: bleach,
    schedule: bleachSchedule,
  },
  {
    slug: "dokkan",
    categories: ["video-game", "gacha"],
    accent: "#ffa94d",
    featured: ["Goku", "Vegeta", "Frieza", "Cell", "Broly"],
    title: "Dragon Ball (Dokkan Battle)",
    description: {
      fr: "Trouve le personnage Dragon Ball du jour d'après ses cartes Dokkan Battle : séries, types, rareté.",
      en: "Find today's Dragon Ball character from their Dokkan Battle cards: series, types, rarity.",
    },
    attributes: [
      exact("series", "Séries", "Series"),
      exact("types", "Types", "Types"),
      exact("classes", "Classes", "Classes"),
      exact("maxRarity", "Rareté max", "Max rarity"),
      { key: "cards", label: { fr: "Nombre de cartes", en: "Cards" }, kind: "ordered" },
      exact("fest", "Dokkan Fest", "Dokkan Fest"),
    ],
    // Persos sans portrait : TypeScript déduit `image?: undefined`, alors que la clé est juste absente du JSON.
    characters: dokkan as GameDef["characters"],
    schedule: dokkanSchedule,
  },
  {
    slug: "genshin",
    categories: ["video-game", "gacha"],
    accent: "#e3b55f",
    featured: ["Furina", "Raiden Shogun", "Zhongli", "Hu Tao", "Nahida"],
    title: "Genshin Impact",
    description: PLAYABLE,
    attributes: [
      ELEMENT,
      WEAPON,
      { key: "region", label: { fr: "Région", en: "Region" }, kind: "exact" },
      RARITY,
      GENDER,
      BODY,
      PATCH,
    ],
    characters: genshin,
    schedule: genshinSchedule,
  },
  {
    slug: "hsr",
    categories: ["video-game", "gacha"],
    accent: "#7cc0ff",
    featured: ["Kafka", "Firefly", "Acheron", "Robin", "Silver Wolf"],
    title: "Honkai: Star Rail",
    description: PLAYABLE,
    attributes: [
      { key: "type", label: { fr: "Type", en: "Type" }, kind: "exact" },
      { key: "path", label: { fr: "Voie", en: "Path" }, kind: "exact" },
      RARITY,
      GENDER,
      FACTION,
      PATCH,
    ],
    characters: hsr,
    schedule: hsrSchedule,
  },
  {
    slug: "zzz",
    categories: ["video-game", "gacha"],
    accent: "#c9ef3a",
    featured: ["Ellen", "Miyabi", "Jane", "Zhu Yuan", "Anby"],
    title: "Zenless Zone Zero",
    description: PLAYABLE,
    attributes: [
      { key: "attribute", label: { fr: "Attribut", en: "Attribute" }, kind: "exact" },
      { key: "specialty", label: { fr: "Spécialité", en: "Specialty" }, kind: "exact" },
      { key: "rank", label: { fr: "Rang", en: "Rank" }, kind: "exact" },
      GENDER,
      BODY,
      FACTION,
      PATCH,
    ],
    characters: zzz,
    schedule: zzzSchedule,
  },
  {
    slug: "wuwa",
    categories: ["video-game", "gacha"],
    accent: "#5fd4c4",
    featured: ["Jinhsi", "Camellya", "Shorekeeper", "Changli", "Jiyan"],
    title: "Wuthering Waves",
    description: PLAYABLE,
    attributes: [ELEMENT, WEAPON, RARITY, GENDER, BODY, FACTION, PATCH],
    characters: wuwa,
    schedule: wuwaSchedule,
  },
  {
    slug: "arknights",
    categories: ["video-game", "gacha"],
    accent: "#4fd1e8",
    featured: ["Amiya", "SilverAsh", "Exusiai", "Texas", "Skadi"],
    title: "Arknights",
    description: find("l'opérateur", "operator"),
    attributes: [
      CLASS,
      exact("branch", "Branche", "Branch"),
      RARITY,
      exact("position", "Position", "Position"),
      GENDER,
      exact("race", "Race", "Race"),
      exact("nation", "Nation", "Nation"),
    ],
    characters: arknights,
    schedule: arknightsSchedule,
  },
  {
    slug: "fgo",
    categories: ["video-game", "gacha"],
    accent: "#c9a0ff",
    featured: ["Altria Pendragon", "Mash Kyrielight", "Gilgamesh (Archer)", "Jeanne d'Arc", "Scáthach"],
    title: "Fate/Grand Order",
    description: find("le servant", "Servant"),
    attributes: [
      CLASS,
      RARITY,
      GENDER,
      exact("attribute", "Attribut", "Attribute"),
      exact("alignment", "Alignement", "Alignment"),
    ],
    characters: fgo,
    schedule: fgoSchedule,
  },
  {
    slug: "umamusume",
    categories: ["video-game", "gacha"],
    accent: "#8ee07a",
    featured: ["Special Week", "Silence Suzuka", "Tokai Teio", "Gold Ship", "Oguri Cap"],
    title: "Umamusume: Pretty Derby",
    description: find("l'Uma", "Uma"),
    attributes: [
      exact("style", "Style de course", "Running style"),
      RARITY,
      exact("dorm", "Dortoir", "Dorm"),
      exact("grade", "Niveau", "Grade"),
      HEIGHT,
      { key: "birthMonth", label: { fr: "Mois de naissance", en: "Birth month" }, kind: "ordered" },
    ],
    characters: umamusume,
    schedule: umamusumeSchedule,
  },
  {
    slug: "azurlane",
    categories: ["video-game", "gacha"],
    accent: "#8fb8ff",
    featured: ["Belfast", "Javelin", "Laffey", "Ayanami", "Z23"],
    title: "Azur Lane",
    description: find("le navire", "ship"),
    attributes: [
      TYPE,
      exact("nation", "Nation", "Nation"),
      exact("rarity", "Rareté", "Rarity"),
      CLASS,
      exact("retrofit", "Rénovation", "Retrofit"),
    ],
    characters: azurlane,
    schedule: azurlaneSchedule,
  },
  {
    slug: "summonerswar",
    categories: ["video-game", "gacha"],
    accent: "#ffe08a",
    featured: ["Lushen", "Veromos", "Theomars", "Bernard", "Belladeon"],
    title: "Summoner's War",
    description: find("le monstre éveillé", "awakened monster"),
    attributes: [
      ELEMENT,
      { key: "stars", label: { fr: "Étoiles", en: "Stars" }, kind: "ordered", unit: "★" },
      exact("archetype", "Archétype", "Archetype"),
      exact("family", "Famille", "Family"),
      exact("leader", "Talent de chef", "Leader skill"),
      exact("secondAwakening", "2e éveil", "2nd awakening"),
    ],
    characters: summonerswar,
    schedule: summonerswarSchedule,
  },
  {
    slug: "gfl",
    categories: ["video-game", "gacha"],
    accent: "#ffb3c1",
    featured: ["M4A1", "AK-12", "HK416", "UMP45", "M16A1"],
    title: "Girls' Frontline",
    description: find("la T-Doll", "T-Doll"),
    attributes: [
      TYPE,
      exact("rarity", "Rareté", "Rarity"),
      exact("nationality", "Nationalité", "Nationality"),
      RELEASE,
      exact("neuralUpgrade", "Neural Upgrade", "Neural Upgrade"),
    ],
    characters: gfl,
    schedule: gflSchedule,
  },
  {
    slug: "pgr",
    categories: ["video-game", "gacha"],
    accent: "#b8c4d6",
    featured: ["Lucia: Crimson Abyss", "Liv: Luminance", "Lee: Entropy", "Vera: Garnet", "Selena: Capriccio"],
    title: "Punishing: Gray Raven",
    description: find("la frame", "frame"),
    attributes: [
      exact("character", "Personnage", "Character"),
      RANK,
      CLASS,
      ELEMENT,
      exact("army", "Armée", "Army"),
      exact("blood", "Groupe sanguin", "Blood type"),
      HEIGHT,
    ],
    // Un perso sans portrait : TypeScript déduit `image?: undefined`, alors que la clé est juste absente du JSON.
    characters: pgr as GameDef["characters"],
    schedule: pgrSchedule,
  },
  {
    slug: "nikke",
    categories: ["video-game", "gacha"],
    accent: "#ff7a8a",
    featured: ["Rapi", "Red Hood", "Scarlet", "Modernia", "Dorothy"],
    title: "Goddess of Victory: Nikke",
    description: find("la Nikke", "Nikke"),
    attributes: [
      CLASS,
      exact("code", "Code", "Code"),
      exact("burst", "Burst", "Burst"),
      WEAPON,
      exact("manufacturer", "Fabricant", "Manufacturer"),
      exact("squad", "Escouade", "Squad"),
      RELEASE,
    ],
    characters: nikke as GameDef["characters"], // portraits partiels, cf. pgr
    schedule: nikkeSchedule,
  },
  {
    slug: "hi3",
    categories: ["video-game", "gacha"],
    accent: "#ff9ad5",
    featured: ["Herrscher of Flamescion", "Herrscher of Sentience", "Herrscher of the Void", "Herrscher of Truth", "White Comet"],
    title: "Honkai Impact 3rd",
    description: find("la battlesuit", "battlesuit"),
    attributes: [
      exact("valkyrie", "Valkyrie", "Valkyrie"),
      TYPE,
      RANK,
      WEAPON,
      exact("damage", "Dégâts", "Damage"),
      { key: "version", label: { fr: "Version", en: "Version" }, kind: "ordered" },
      exact("augment", "Augment", "Augment"),
    ],
    characters: hi3,
    schedule: hi3Schedule,
  },
  {
    slug: "ffbe",
    categories: ["video-game", "gacha"],
    accent: "#7aa7ff",
    featured: ["Rain", "Lasswell", "Fina", "Cloud", "Noctis"],
    title: "Final Fantasy Brave Exvius",
    description: find("l'unité", "unit"),
    attributes: [
      exact("origin", "Jeu d'origine", "Origin"),
      GENDER,
      exact("race", "Race", "Race"),
      exact("baseRarity", "Rareté de base", "Base rarity"),
      exact("maxRarity", "Rareté max", "Max rarity"),
      ROLE,
      exact("availability", "Disponibilité", "Availability"),
    ],
    characters: ffbe as GameDef["characters"], // portraits partiels, cf. pgr
    schedule: ffbeSchedule,
  },
  {
    slug: "raid",
    categories: ["video-game", "gacha"],
    accent: "#ff9a6b",
    featured: ["Arbiter", "Kael", "Siphi the Lost Bride", "Duchess Lilitu", "Lord Shazar"],
    title: "Raid: Shadow Legends",
    description: find("le champion", "champion"),
    attributes: [
      FACTION,
      exact("alliance", "Alliance", "Alliance"),
      exact("affinity", "Affinité", "Affinity"),
      ROLE,
      exact("rarity", "Rareté", "Rarity"),
    ],
    characters: raid as GameDef["characters"], // portraits partiels, cf. pgr
    schedule: raidSchedule,
  },
];

// Ordre alphabétique partout (accueil, filtres) : l'ordre du tableau ci-dessus n'a pas d'importance.
export const games = all.filter((g) => !HIDDEN.has(g.slug)).sort((x, y) => x.title.localeCompare(y.title, "fr"));

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
