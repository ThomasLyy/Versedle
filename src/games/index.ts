import type { GameDef } from "@/lib/game";
import animalCrossing from "./animal-crossing/characters.json" with { type: "json" };
import animalCrossingSchedule from "./animal-crossing/schedule.json" with { type: "json" };
import arknights from "./arknights/characters.json" with { type: "json" };
import arknightsSchedule from "./arknights/schedule.json" with { type: "json" };
import azurlane from "./azurlane/characters.json" with { type: "json" };
import azurlaneSchedule from "./azurlane/schedule.json" with { type: "json" };
import dc from "./dc/characters.json" with { type: "json" };
import dcSchedule from "./dc/schedule.json" with { type: "json" };
import disney from "./disney/characters.json" with { type: "json" };
import harryPotter from "./harry-potter/characters.json" with { type: "json" };
import harryPotterSchedule from "./harry-potter/schedule.json" with { type: "json" };
import disneySchedule from "./disney/schedule.json" with { type: "json" };
import dota2 from "./dota2/characters.json" with { type: "json" };
import dota2Schedule from "./dota2/schedule.json" with { type: "json" };
import dragonBall from "./dragon-ball/characters.json" with { type: "json" };
import dragonBallSchedule from "./dragon-ball/schedule.json" with { type: "json" };
import fairyTail from "./fairy-tail/characters.json" with { type: "json" };
import fairyTailSchedule from "./fairy-tail/schedule.json" with { type: "json" };
import fgo from "./fgo/characters.json" with { type: "json" };
import fgoSchedule from "./fgo/schedule.json" with { type: "json" };
import genshin from "./genshin/characters.json" with { type: "json" };
import genshinSchedule from "./genshin/schedule.json" with { type: "json" };
import gfl from "./gfl/characters.json" with { type: "json" };
import gflSchedule from "./gfl/schedule.json" with { type: "json" };
import guiltyGear from "./guilty-gear/characters.json" with { type: "json" };
import guiltyGearSchedule from "./guilty-gear/schedule.json" with { type: "json" };
import hi3 from "./hi3/characters.json" with { type: "json" };
import hi3Schedule from "./hi3/schedule.json" with { type: "json" };
import hsr from "./hsr/characters.json" with { type: "json" };
import hsrSchedule from "./hsr/schedule.json" with { type: "json" };
import jojo from "./jojo/characters.json" with { type: "json" };
import jojoSchedule from "./jojo/schedule.json" with { type: "json" };
import lol from "./lol/characters.json" with { type: "json" };
import lolSchedule from "./lol/schedule.json" with { type: "json" };
import marvel from "./marvel/characters.json" with { type: "json" };
import marvelSchedule from "./marvel/schedule.json" with { type: "json" };
import middleEarth from "./middle-earth/characters.json" with { type: "json" };
import middleEarthSchedule from "./middle-earth/schedule.json" with { type: "json" };
import monsterHunter from "./monster-hunter/characters.json" with { type: "json" };
import monsterHunterSchedule from "./monster-hunter/schedule.json" with { type: "json" };
import mha from "./my-hero-academia/characters.json" with { type: "json" };
import mhaSchedule from "./my-hero-academia/schedule.json" with { type: "json" };
import naruto from "./naruto/characters.json" with { type: "json" };
import narutoSchedule from "./naruto/schedule.json" with { type: "json" };
import nikke from "./nikke/characters.json" with { type: "json" };
import nikkeSchedule from "./nikke/schedule.json" with { type: "json" };
import onePiece from "./one-piece/characters.json" with { type: "json" };
import onePieceSchedule from "./one-piece/schedule.json" with { type: "json" };
import overwatch from "./overwatch/characters.json" with { type: "json" };
import overwatchSchedule from "./overwatch/schedule.json" with { type: "json" };
import pgr from "./pgr/characters.json" with { type: "json" };
import pgrSchedule from "./pgr/schedule.json" with { type: "json" };
import pokemon from "./pokemon/characters.json" with { type: "json" };
import pokemonSchedule from "./pokemon/schedule.json" with { type: "json" };
import pokemonGenSchedules from "./pokemon/schedule-gen.json" with { type: "json" };
import soulcalibur from "./soulcalibur/characters.json" with { type: "json" };
import soulcaliburSchedule from "./soulcalibur/schedule.json" with { type: "json" };
import starWars from "./star-wars/characters.json" with { type: "json" };
import starWarsSchedule from "./star-wars/schedule.json" with { type: "json" };
import streetFighter from "./street-fighter/characters.json" with { type: "json" };
import streetFighterSchedule from "./street-fighter/schedule.json" with { type: "json" };
import summonerswar from "./summonerswar/characters.json" with { type: "json" };
import summonerswarSchedule from "./summonerswar/schedule.json" with { type: "json" };
import tekken from "./tekken/characters.json" with { type: "json" };
import tekkenSchedule from "./tekken/schedule.json" with { type: "json" };
import umamusume from "./umamusume/characters.json" with { type: "json" };
import umamusumeSchedule from "./umamusume/schedule.json" with { type: "json" };
import valorant from "./valorant/characters.json" with { type: "json" };
import valorantSchedule from "./valorant/schedule.json" with { type: "json" };
import wuwa from "./wuwa/characters.json" with { type: "json" };
import wuwaSchedule from "./wuwa/schedule.json" with { type: "json" };
import xmen from "./x-men/characters.json" with { type: "json" };
import xmenSchedule from "./x-men/schedule.json" with { type: "json" };
import zzz from "./zzz/characters.json" with { type: "json" };
import zzzSchedule from "./zzz/schedule.json" with { type: "json" };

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
// Collab d'origine (scripts/data/collabs.mjs, fetch-summonerswar.mjs), « Aucune » sinon.
const COLLAB = { key: "collab", label: { fr: "Collab", en: "Collab" }, kind: "exact" } as const;
const TYPE = { key: "type", label: { fr: "Type", en: "Type" }, kind: "exact" } as const;
const RANK = { key: "rank", label: { fr: "Rang", en: "Rank" }, kind: "exact" } as const;
const HEIGHT = { key: "height", label: { fr: "Taille", en: "Height" }, kind: "ordered", unit: "cm" } as const;
const RELEASE = { key: "release", label: { fr: "Sortie", en: "Release" }, kind: "ordered" } as const;
const find = (fr: string, en: string) => ({ fr: `Trouve ${fr} du jour.`, en: `Find today's ${en}.` });

// Univers prêts mais retirés du site : trop de persos aux indices identiques (Girls' Frontline).
// Les retirer d'ici pour les remettre en ligne.
const HIDDEN = new Set(["gfl"]);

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
      { key: "type1", label: { fr: "Type 1", en: "Type 1" }, kind: "exact", partialWith: "type2" },
      { key: "type2", label: { fr: "Type 2", en: "Type 2" }, kind: "exact", partialWith: "type1" },
      { key: "generation", label: { fr: "Génération", en: "Generation" }, kind: "ordered" },
      { key: "color", label: { fr: "Couleur", en: "Color" }, kind: "exact" },
      { key: "eggGroups", label: { fr: "Groupes d'œufs", en: "Egg groups" }, kind: "exact" },
      { key: "stage", label: { fr: "Stade d'évolution", en: "Evolution stage" }, kind: "ordered" },
      { key: "height", label: { fr: "Taille", en: "Height" }, kind: "ordered", unit: "m" },
      { key: "weight", label: { fr: "Poids", en: "Weight" }, kind: "ordered", unit: "kg" },
    ],
    characters: pokemon,
    schedule: pokemonSchedule,
    genSchedules: pokemonGenSchedules,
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
      { key: "bounty", label: { fr: "Prime", en: "Bounty" }, kind: "ordered", unit: "฿", zero: { fr: "Aucune", en: "None" } },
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
      exact("family", "Famille", "Family"),
      exact("universe", "Univers", "Universe"),
      { key: "age", label: { fr: "Âge", en: "Age" }, kind: "ordered" },
      { key: "stage", label: { fr: "Stade de transformation", en: "Transformation stage" }, kind: "ordered" },
      { key: "arc", label: { fr: "1re apparition", en: "Debut" }, kind: "ordered" },
    ],
    characters: dragonBall as GameDef["characters"], // Kami, Shu et Super C-17 sans portrait : TypeScript déduit `image?: undefined`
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
      { key: "luck", label: { fr: "Chance", en: "Luck" }, kind: "ordered" },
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
      COLLAB,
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
    characters: pgr,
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
    characters: nikke,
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
    ],
    characters: hi3,
    schedule: hi3Schedule,
  },
  {
    slug: "lol",
    categories: ["video-game"],
    accent: "#c8aa6e",
    featured: ["Ahri", "Jinx", "Yasuo", "Lee Sin", "Lux"],
    title: "League of Legends",
    description: find("le champion", "champion"),
    attributes: [
      GENDER,
      exact("positions", "Postes", "Positions"),
      exact("species", "Espèce", "Species"),
      exact("resource", "Ressource", "Resource"),
      exact("range", "Portée", "Range"),
      exact("region", "Régions", "Regions"),
      RELEASE,
    ],
    characters: lol,
    schedule: lolSchedule,
  },
  {
    slug: "animal-crossing",
    categories: ["video-game"],
    accent: "#7ed6a5",
    featured: ["Raymond", "Marshal", "Ankha", "Judy", "Stitches"],
    title: "Animal Crossing",
    description: {
      fr: "Trouve le villageois du jour parmi ceux d'Animal Crossing: New Horizons.",
      en: "Find today's villager from Animal Crossing: New Horizons.",
    },
    attributes: [
      exact("species", "Espèce", "Species"),
      exact("personality", "Personnalité", "Personality"),
      GENDER,
      exact("color", "Couleur dominante", "Main color"),
      exact("hobby", "Hobby", "Hobby"),
      { key: "birthday", label: { fr: "Anniversaire", en: "Birthday" }, kind: "ordered" },
    ],
    characters: animalCrossing,
    schedule: animalCrossingSchedule,
  },
  {
    slug: "dota2",
    categories: ["video-game"],
    accent: "#ff6b4a",
    featured: ["Pudge", "Juggernaut", "Invoker", "Crystal Maiden", "Phantom Assassin"],
    title: "Dota 2",
    description: find("le héros", "hero"),
    attributes: [
      GENDER,
      exact("attribute", "Attribut", "Attribute"),
      exact("attack", "Attaque", "Attack"),
      exact("roles", "Rôles", "Roles"),
      { key: "complexity", label: { fr: "Complexité", en: "Complexity" }, kind: "ordered" },
      { key: "speed", label: { fr: "Vitesse", en: "Move speed" }, kind: "ordered" },
      { key: "legs", label: { fr: "Jambes", en: "Legs" }, kind: "ordered" },
    ],
    characters: dota2,
    schedule: dota2Schedule,
  },
  // Monster Hunter : grands monstres des jeux principaux, infobox du wiki Fandom (scripts/fetch-monster-hunter.mjs).
  {
    slug: "monster-hunter",
    categories: ["video-game"],
    accent: "#e8a33d",
    featured: ["Rathalos", "Zinogre", "Nargacuga", "Tigrex", "Fatalis"],
    title: "Monster Hunter",
    description: find("le monstre", "monster"),
    attributes: [
      exact("class", "Classe", "Class"),
      exact("element", "Élément", "Element"),
      exact("weakness", "Faiblesse", "Weakness"),
      exact("ailments", "Statuts", "Ailments"),
      exact("color", "Couleur", "Color"),
      { key: "generation", label: { fr: "Génération", en: "Generation" }, kind: "ordered" },
    ],
    characters: monsterHunter,
    schedule: monsterHunterSchedule,
  },
  {
    slug: "guilty-gear",
    categories: ["video-game"],
    accent: "#ff5c5c",
    featured: ["Sol Badguy", "Ky Kiske", "Bridget", "May", "Ramlethal Valentine"],
    title: "Guilty Gear",
    description: find("le personnage", "character"),
    attributes: [
      GENDER,
      exact("race", "Race", "Race"),
      exact("origin", "Origine", "Origin"),
      HEIGHT,
      exact("affiliation", "Affiliation", "Affiliation"),
      { key: "arc", label: { fr: "Premier jeu", en: "First game" }, kind: "ordered" },
    ],
    characters: guiltyGear,
    schedule: guiltyGearSchedule,
  },
  {
    slug: "tekken",
    categories: ["video-game"],
    accent: "#ff6b6b",
    featured: ["Jin", "Kazuya", "Heihachi", "King", "Nina"],
    title: "Tekken",
    description: find("le combattant", "fighter"),
    attributes: [
      GENDER,
      exact("species", "Espèce", "Species"),
      exact("origin", "Origine", "Origin"),
      exact("style", "Style de combat", "Fighting style"),
      HEIGHT,
      { key: "arc", label: { fr: "Premier jeu", en: "First game" }, kind: "ordered" },
    ],
    characters: tekken,
    schedule: tekkenSchedule,
  },
  {
    slug: "street-fighter",
    categories: ["video-game"],
    accent: "#ffa94d",
    featured: ["Ryu", "Chun-Li", "Ken", "Cammy", "Blanka"],
    title: "Street Fighter",
    description: find("le combattant", "fighter"),
    attributes: [
      GENDER,
      exact("origin", "Origine", "Origin"),
      exact("style", "Style de combat", "Fighting style"),
      HEIGHT,
      exact("blood", "Groupe sanguin", "Blood type"),
      { key: "arc", label: { fr: "Premier jeu", en: "First game" }, kind: "ordered" },
    ],
    characters: streetFighter,
    schedule: streetFighterSchedule,
  },
  {
    slug: "soulcalibur",
    categories: ["video-game"],
    accent: "#74c0fc",
    featured: ["Nightmare", "Ivy", "Mitsurugi", "Sophitia", "Voldo"],
    title: "SoulCalibur",
    description: find("le combattant", "fighter"),
    attributes: [
      GENDER,
      exact("origin", "Origine", "Origin"),
      WEAPON,
      HEIGHT,
      exact("blood", "Groupe sanguin", "Blood type"),
      { key: "arc", label: { fr: "Premier jeu", en: "First game" }, kind: "ordered" },
    ],
    characters: soulcalibur,
    schedule: soulcaliburSchedule,
  },
  {
    slug: "valorant",
    categories: ["video-game"],
    accent: "#ff4655",
    featured: ["Jett", "Sage", "Reyna", "Phoenix", "Omen"],
    title: "Valorant",
    description: find("l'agent", "agent"),
    attributes: [
      GENDER,
      exact("role", "Rôle", "Role"),
      exact("country", "Pays", "Country"),
      exact("continent", "Continent", "Continent"),
      RELEASE,
    ],
    characters: valorant,
    schedule: valorantSchedule,
  },
  {
    slug: "overwatch",
    categories: ["video-game"],
    accent: "#f99e1a",
    featured: ["Tracer", "Mercy", "Reinhardt", "D.Va", "Genji"],
    title: "Overwatch",
    description: find("le héros", "hero"),
    attributes: [
      GENDER,
      exact("role", "Rôle", "Role"),
      exact("subrole", "Sous-rôle", "Sub-role"),
      exact("species", "Espèce", "Species"),
      exact("origin", "Origine", "Origin"),
      { key: "age", label: { fr: "Âge", en: "Age" }, kind: "ordered" },
      { key: "health", label: { fr: "Points de vie", en: "Health" }, kind: "ordered" },
    ],
    characters: overwatch,
    schedule: overwatchSchedule,
  },
  // Marvel, X-Men et DC : même source (superhero-api), pouvoirs écrits à la main (scripts/data/comics-powers.mjs).
  {
    slug: "marvel",
    categories: ["comics"],
    accent: "#ff5f5f",
    featured: ["Spider-Man", "Iron Man", "Captain America", "Thor", "Hulk"],
    title: "Marvel",
    description: {
      fr: "Trouve le héros (ou le vilain) Marvel du jour parmi plus de 250 personnages des comics.",
      en: "Find today's Marvel hero (or villain) among more than 250 comic book characters.",
    },
    attributes: [
      GENDER,
      exact("side", "Camp", "Side"),
      exact("species", "Espèce", "Species"),
      exact("hair", "Cheveux", "Hair"),
      HEIGHT,
      exact("powers", "Pouvoirs", "Powers"),
      exact("teams", "Équipes", "Teams"),
    ],
    characters: marvel,
    schedule: marvelSchedule,
  },
  {
    slug: "x-men",
    categories: ["comics"],
    accent: "#ffd23f",
    featured: ["Wolverine", "Storm", "Cyclops", "Magneto", "Professor X"],
    title: "X-Men",
    description: {
      fr: "Trouve le mutant du jour : X-Men, Confrérie, Club des Damnés et compagnie.",
      en: "Find today's mutant: X-Men, Brotherhood, Hellfire Club and more.",
    },
    attributes: [
      GENDER,
      exact("side", "Camp", "Side"),
      exact("hair", "Cheveux", "Hair"),
      HEIGHT,
      exact("powers", "Pouvoirs", "Powers"),
      exact("teams", "Équipes mutantes", "Mutant teams"),
    ],
    characters: xmen,
    schedule: xmenSchedule,
  },
  {
    slug: "dc",
    categories: ["comics"],
    accent: "#0476f2",
    featured: ["Superman", "Wonder Woman", "Joker", "Harley Quinn", "Flash"],
    title: "DC Comics",
    description: {
      fr: "Trouve le héros (ou le vilain) DC du jour : Ligue de justice, Teen Titans, ennemis de Batman…",
      en: "Find today's DC hero (or villain): Justice League, Teen Titans, Batman's rogues…",
    },
    attributes: [
      GENDER,
      exact("side", "Camp", "Side"),
      exact("species", "Espèce", "Species"),
      exact("hair", "Cheveux", "Hair"),
      HEIGHT,
      exact("powers", "Pouvoirs", "Powers"),
      exact("teams", "Équipes", "Teams"),
    ],
    characters: dc,
    schedule: dcSchedule,
  },
  // Star Wars : ~100 persos des films et séries écrits à la main (scripts/data/star-wars.mjs), portraits du Databank officiel.
  {
    slug: "star-wars",
    categories: ["film-series"],
    accent: "#ffe81f",
    featured: ["Darth Vader", "Luke Skywalker", "Yoda", "Leia Organa", "Grogu"],
    title: "Star Wars",
    description: {
      fr: "Trouve le personnage Star Wars du jour : les 9 films, Rogue One, Solo et les séries.",
      en: "Find today's Star Wars character: the 9 films, Rogue One, Solo and the series.",
    },
    attributes: [
      GENDER,
      exact("species", "Espèce", "Species"),
      exact("affiliations", "Affiliations", "Affiliations"),
      exact("homeworld", "Planète natale", "Homeworld"),
      exact("force", "Force", "Force"),
      { key: "debut", label: { fr: "1re apparition", en: "First appearance" }, kind: "ordered" },
    ],
    characters: starWars,
    schedule: starWarsSchedule,
  },
  // Harry Potter : les 7 livres et les 3 films Animaux fantastiques, infobox du wiki Fandom relue à la main (scripts/data/harry-potter.mjs).
  {
    slug: "harry-potter",
    categories: ["film-series"],
    accent: "#d4a843",
    featured: ["Harry Potter", "Hermione Granger", "Albus Dumbledore", "Severus Snape", "Dobby"],
    title: "Harry Potter",
    description: {
      fr: "Trouve le personnage Harry Potter du jour : sorcier, moldu ou créature, des 7 livres et des films Animaux fantastiques.",
      en: "Find today's Harry Potter character: a wizard, Muggle or creature from the 7 books and the Fantastic Beasts films.",
    },
    attributes: [
      GENDER,
      exact("species", "Espèce", "Species"),
      exact("blood", "Sang", "Blood status"),
      exact("house", "Maison", "House"),
      exact("camp", "Camp", "Allegiance"),
      exact("job", "Occupation", "Occupation"),
      exact("patronus", "Patronus", "Patronus"),
      exact("dead", "Vivant/Mort", "Alive/Dead"),
      { key: "arc", label: { fr: "Première apparition", en: "First appearance" }, kind: "ordered" },
    ],
    characters: harryPotter,
    schedule: harryPotterSchedule,
  },
  // Disney : princesses, princes charmants, héros, acolytes et méchants de 30 grands classiques, écrits à la main (scripts/data/disney.mjs), portraits du wiki Fandom.
  {
    slug: "disney",
    categories: ["film-series"],
    accent: "#6fa8ff",
    featured: ["Simba", "Ariel", "Genie", "Elsa", "Maleficent"],
    title: "Disney",
    description: {
      fr: "Trouve le personnage Disney du jour : princesse, prince charmant, héros, acolyte ou méchant de 30 grands classiques.",
      en: "Find today's Disney character: a princess, Prince Charming, hero, sidekick or villain from 30 classics.",
    },
    attributes: [
      GENDER,
      exact("role", "Rôle", "Role"),
      exact("species", "Espèce", "Species"),
      exact("region", "Région", "Region"),
      exact("magic", "Magie", "Magic"),
      exact("color", "Couleur", "Color"),
      { key: "arc", label: { fr: "Film", en: "Film" }, kind: "ordered" },
    ],
    characters: disney,
    schedule: disneySchedule,
  },
  // Terre du Milieu : les 6 films de Peter Jackson, persos écrits à la main (scripts/data/middle-earth.mjs), portraits des wikis Fandom.
  {
    slug: "middle-earth",
    categories: ["film-series"],
    accent: "#c9a227",
    featured: ["Gandalf", "Frodo Baggins", "Aragorn", "Gollum", "The Balrog"],
    title: { fr: "Terre du Milieu", en: "Middle-earth" },
    description: {
      fr: "Trouve le personnage du jour de la Terre du Milieu : la trilogie du Hobbit et celle du Seigneur des Anneaux.",
      en: "Find today's Middle-earth character: The Hobbit and The Lord of the Rings film trilogies.",
    },
    attributes: [
      GENDER,
      exact("race", "Race", "Race"),
      exact("affiliations", "Affiliations", "Affiliations"),
      exact("family", "Famille", "Family"),
      exact("weapons", "Armes", "Weapons"),
      { key: "born", label: { fr: "Né au", en: "Born in" }, kind: "ordered" },
      { key: "debut", label: { fr: "1re apparition", en: "First appearance" }, kind: "ordered" },
    ],
    characters: middleEarth,
    schedule: middleEarthSchedule,
  },
];

/** Tous les univers, masqués compris : le calendrier (scripts/schedule.mjs) en a besoin pour écarter les jumeaux. */
export const allGames = all;

// Pas de localize() ici : les scripts Node chargent ce fichier sans l'alias « @/ ».
const frTitle = (g: GameDef) => (typeof g.title === "string" ? g.title : g.title.fr);
// Ordre alphabétique partout (accueil, filtres) : l'ordre du tableau ci-dessus n'a pas d'importance.
export const games = all.filter((g) => !HIDDEN.has(g.slug)).sort((x, y) => frTitle(x).localeCompare(frTitle(y), "fr"));

export const getGame = (slug: string) => games.find((g) => g.slug === slug);

/** Ce que les succès savent de chaque univers visible (passé aux composants clients à la place des fiches). */
export const achievementUniverses = games.map((g) => ({ slug: g.slug, start: g.schedule.start, total: g.characters.length }));
