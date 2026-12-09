import { SITE } from "./site.ts";

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];

export const hasLocale = (s: string): s is Locale => (locales as readonly string[]).includes(s);

/** Langue préférée d'après l'en-tête Accept-Language (ordre du navigateur), anglais par défaut. */
export function pickLocale(acceptLanguage: string | null): Locale {
  for (const part of (acceptLanguage ?? "").split(",")) {
    const lang = part.split(";")[0].trim().slice(0, 2).toLowerCase();
    if (hasLocale(lang)) return lang;
  }
  return "en";
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`;

/** "2026-12-05" → « 5 décembre 2026 » / "December 5, 2026". */
export const formatDay = (day: string, lang: Locale) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const dictionaries = {
  fr: {
    tagline: "Un personnage à deviner par jour, pour chaque univers.",
    heroTag: (n: number) => `Round du jour · ${n} univers`,
    heroLines: ["Un perso.", "Un jour.", "Trouve-le."],
    start: "Choisir un univers",
    heroText:
      "Propose un nom, compare les indices, trouve le perso du jour. Même énigme pour tout le monde, renouvelée à minuit, heure de Paris.",
    nextIn: "Prochaine énigme dans",
    howItWorks: "Comment ça marche",
    steps: [
      { title: "Choisis un univers", text: "Jeux vidéo, anime, manga, gachas, comics ou films : un personnage différent t'attend dans chacun." },
      { title: "Propose un personnage", text: "Chaque essai compare ses caractéristiques à celles du personnage du jour." },
      { title: "Suis les indices", text: "Vert : exact. Orange : en partie. Flèches : plus haut ou plus bas. Trouve en un minimum d'essais." },
    ],
    fullRules: "Toutes les règles",
    aboutLink: `À propos de ${SITE.name}`,
    footerNav: "Informations",
    play: "Jouer",
    characters: (n: number) => `${n} personnages`,
    solved: (n: number) => `Trouvé en ${plural(n, "essai")}`,
    started: (n: number) => `${plural(n, "essai")}, pas encore trouvé`,
    todo: "À jouer aujourd'hui",
    placeholder: "Commence à taper un nom…",
    attempts: (n: number) => plural(n, "essai"),
    legend: { correct: "Juste", partial: "En partie", wrong: "Faux", unknown: "Inconnu", arrows: "Plus haut / plus bas" },
    footer:
      "Fan site non officiel. Personnages et images © leurs ayants droit (The Pokémon Company, Masashi Kishimoto, Eiichirō Oda, Akira Toriyama, Hirohiko Araki, Kōhei Horikoshi, Hiro Mashima, HoYoverse, Kuro Games, Hypergryph, Yostar, Aniplex, TYPE-MOON, Cygames, Com2uS, Sunborn, Manjuu, Marvel, DC, Riot Games, Blizzard Entertainment, Lucasfilm). Données : PokeAPI, AniList, Data Dragon, Meraki Analytics, valorant-api.com, OverFast API, superhero-api, Star Wars Databank, Project Amber, encore.moe, Enka.Network, ArknightsGameData, Atlas Academy, umapyoi.net, SWARFARM, IOP Wiki, GRAY RAVENS, wikis Fandom, wiki miHoYo et JoJo Wiki. " +
      SITE.name +
      " n'est pas approuvé par Riot Games et ne reflète pas les opinions de Riot Games ni de quiconque participe officiellement à la production ou à la gestion des propriétés de Riot Games. Riot Games et toutes les propriétés associées sont des marques ou des marques déposées de Riot Games, Inc.",
    allGames: "← Tous les jeux",
    backHome: "← Accueil",
    feedbackTitle: "Signaler ou proposer",
    feedbackText: "Une fiche erronée, un bug, un univers à ajouter, des indices à revoir ou une idée : remplis ce formulaire, il ouvre un ticket sur le dépôt du projet.",
    gamesNav: "Jeux",
    gamesTitle: "Choisis ton univers",
    gamesText: (n: number) => `Une énigme par jour dans chacun des ${n} univers. Filtre par catégorie ou cherche ton préféré.`,
    collectionNav: "Collection",
    collectionTitle: "Ta collection",
    collectionText: "Chaque perso trouvé rejoint la collection de son univers, énigmes précédentes comprises. Les cases « ? » restent à découvrir.",
    collectionTeaser: "Remplis ta collection",
    found: "trouvés",
    addedToCollection: (n: number, total: number) => `Ajouté à ta collection · ${n} / ${total}`,
    search: "Rechercher un univers",
    searchPlaceholder: "Naruto, Genshin…",
    noResults: "Aucun univers ne correspond.",
    filter: "Filtrer par catégorie",
    categories: { all: "Tout", "video-game": "Jeu vidéo", "anime-manga": "Anime / Manga", gacha: "Gacha", comics: "Comics", "film-series": "Films & séries" },
    typeName: "Tape un nom :",
    submit: "Valider",
    unknown: "Personnage inconnu.",
    already: "Déjà essayé.",
    name: "Nom",
    won: (name: string, n: number) => `Bravo ! C'était ${name}, trouvé en ${plural(n, "essai")}.`,
    share: "Partager",
    copied: "Copié !",
    shareText: (title: string, day: string, n: number) => `${SITE.name} ${title} ${day} : trouvé en ${plural(n, "essai")}`,
    verdict: {
      correct: "correct",
      partial: "partiellement correct",
      wrong: "incorrect",
      higher: "la réponse est plus grande",
      lower: "la réponse est plus petite",
      unknown: "valeur inconnue, aucun indice",
    },
    stats: { played: "Parties", won: "Trouvés", streak: "Série", best: "Record", average: "Essais moy." },
    archive: "Énigmes précédentes",
    archiveText: "Rejoue les jours manqués. Ceux-là ne comptent pas dans la série.",
    pastPuzzle: (date: string) => `Énigme du ${date}`,
    backToToday: "Énigme du jour →",
    notPlayed: "À jouer",
    noArchive: "Pas encore d'énigme passée : reviens demain.",
  },
  en: {
    tagline: "One character to guess every day, for each universe.",
    heroTag: (n: number) => `Today's round · ${plural(n, "universe")}`,
    heroLines: ["One character.", "One day.", "Find them."],
    start: "Pick a universe",
    heroText:
      "Type a name, compare the clues, find today's character. Same puzzle for everyone, renewed at midnight, Paris time.",
    nextIn: "Next puzzle in",
    howItWorks: "How it works",
    steps: [
      { title: "Pick a universe", text: "Video games, anime, manga, gachas, comics or films: a different character awaits in each one." },
      { title: "Guess a character", text: "Each guess compares their traits with today's character." },
      { title: "Follow the clues", text: "Green: right. Orange: partly. Arrows: higher or lower. Find it in as few guesses as you can." },
    ],
    fullRules: "Full rules",
    aboutLink: `About ${SITE.name}`,
    footerNav: "Information",
    play: "Play",
    characters: (n: number) => `${n} characters`,
    solved: (n: number) => `Found in ${plural(n, "guess", "guesses")}`,
    started: (n: number) => `${plural(n, "guess", "guesses")}, not found yet`,
    todo: "Play today",
    placeholder: "Start typing a name…",
    attempts: (n: number) => plural(n, "guess", "guesses"),
    legend: { correct: "Right", partial: "Partly", wrong: "Wrong", unknown: "Unknown", arrows: "Higher / lower" },
    footer:
      "Unofficial fan site. Characters and images © their owners (The Pokémon Company, Masashi Kishimoto, Eiichirō Oda, Akira Toriyama, Hirohiko Araki, Kōhei Horikoshi, Hiro Mashima, HoYoverse, Kuro Games, Hypergryph, Yostar, Aniplex, TYPE-MOON, Cygames, Com2uS, Sunborn, Manjuu, Marvel, DC, Riot Games, Blizzard Entertainment, Lucasfilm). Data: PokeAPI, AniList, Data Dragon, Meraki Analytics, valorant-api.com, OverFast API, superhero-api, Star Wars Databank, Project Amber, encore.moe, Enka.Network, ArknightsGameData, Atlas Academy, umapyoi.net, SWARFARM, IOP Wiki, GRAY RAVENS, Fandom wikis, miHoYo wiki and JoJo Wiki. " +
      SITE.name +
      " isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.",
    allGames: "← All games",
    backHome: "← Home",
    feedbackTitle: "Report or suggest",
    feedbackText: "A wrong character sheet, a bug, a universe to add, clues to rethink or an idea: fill in this form, it opens an issue on the project repository.",
    gamesNav: "Games",
    gamesTitle: "Pick your universe",
    gamesText: (n: number) => `One puzzle a day in each of the ${n} universes. Filter by category or search for your favorite.`,
    collectionNav: "Collection",
    collectionTitle: "Your collection",
    collectionText: "Every character you find joins their universe's collection, previous puzzles included. The “?” slots are still to discover.",
    collectionTeaser: "Fill your collection",
    found: "found",
    addedToCollection: (n: number, total: number) => `Added to your collection · ${n} / ${total}`,
    search: "Search a universe",
    searchPlaceholder: "Naruto, Genshin…",
    noResults: "No universe matches.",
    filter: "Filter by category",
    categories: { all: "All", "video-game": "Video games", "anime-manga": "Anime / Manga", gacha: "Gacha", comics: "Comics", "film-series": "Films & series" },
    typeName: "Type a name:",
    submit: "Guess",
    unknown: "Unknown character.",
    already: "Already guessed.",
    name: "Name",
    won: (name: string, n: number) => `Well done! It was ${name}, found in ${plural(n, "guess", "guesses")}.`,
    share: "Share",
    copied: "Copied!",
    shareText: (title: string, day: string, n: number) =>
      `${SITE.name} ${title} ${day}: found in ${plural(n, "guess", "guesses")}`,
    verdict: {
      correct: "correct",
      partial: "partially correct",
      wrong: "wrong",
      higher: "the answer is higher",
      lower: "the answer is lower",
      unknown: "unknown value, no clue",
    },
    stats: { played: "Played", won: "Found", streak: "Streak", best: "Best", average: "Avg. guesses" },
    archive: "Previous puzzles",
    archiveText: "Replay the days you missed. They don't count toward your streak.",
    pastPuzzle: (date: string) => `Puzzle of ${date}`,
    backToToday: "Today's puzzle →",
    notPlayed: "Not played",
    noArchive: "No past puzzle yet: come back tomorrow.",
  },
} satisfies Record<Locale, unknown>;
