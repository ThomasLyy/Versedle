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
      "Même énigme pour tout le monde, nouvelle à minuit (heure de Paris).",
    nextIn: "Prochaine énigme dans",
    howItWorks: "Comment ça marche",
    steps: [
      { title: "Choisis un univers", text: "Jeux, anime, gachas, comics, films." },
      { title: "Propose un perso", text: "Ses traits sont comparés à ceux du perso du jour." },
      { title: "Lis les indices", text: "Vert : exact. Orange : en partie. ↑↓ : plus ou moins." },
    ],
    footerNav: "Informations",
    play: "Jouer",
    characters: (n: number) => `${n} personnages`,
    solved: (n: number) => `Trouvé en ${plural(n, "essai")}`,
    started: (n: number) => `${plural(n, "essai")}, pas encore trouvé`,
    placeholder: "Commence à taper un nom…",
    attempts: (n: number) => plural(n, "essai"),
    legend: { correct: "Juste", partial: "En partie", wrong: "Faux", unknown: "Inconnu", arrows: "Plus haut / plus bas" },
    footer: "Fan site non officiel et gratuit. Personnages et images © leurs ayants droit.",
    credits: "Crédits et mentions",
    allGames: "Tous les jeux",
    home: "Accueil",
    feedbackTitle: "Signaler ou proposer",
    feedbackText: "Une fiche erronée, un bug, un univers à ajouter, des indices à revoir ou une idée : remplis ce formulaire, il ouvre un ticket sur le dépôt du projet.",
    gamesNav: "Jeux",
    gamesTitle: "Choisis ton univers",
    gamesText: (n: number) => `Une énigme par jour dans chacun des ${n} univers.`,
    collectionNav: "Collection",
    collectionTitle: "Ta collection",
    collectionText: "Chaque perso trouvé rejoint sa collection, énigmes passées comprises.",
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
    archiveText: "Rattrape les jours manqués. Ils ne comptent pas dans la série.",
    pastPuzzle: (date: string) => `Énigme du ${date}`,
    backToToday: "Énigme du jour →",
    notPlayed: "À jouer",
    noArchive: "Pas encore d'énigme passée : reviens demain.",
    loadError: "Impossible de charger l'énigme. Vérifie ta connexion et recharge la page.",
  },
  en: {
    tagline: "One character to guess every day, for each universe.",
    heroTag: (n: number) => `Today's round · ${plural(n, "universe")}`,
    heroLines: ["One character.", "One day.", "Find them."],
    start: "Pick a universe",
    heroText:
      "Same puzzle for everyone, new at midnight (Paris time).",
    nextIn: "Next puzzle in",
    howItWorks: "How it works",
    steps: [
      { title: "Pick a universe", text: "Games, anime, gachas, comics, films." },
      { title: "Guess a character", text: "Their traits are compared with today's character." },
      { title: "Read the clues", text: "Green: right. Orange: partly. ↑↓: higher or lower." },
    ],
    footerNav: "Information",
    play: "Play",
    characters: (n: number) => `${n} characters`,
    solved: (n: number) => `Found in ${plural(n, "guess", "guesses")}`,
    started: (n: number) => `${plural(n, "guess", "guesses")}, not found yet`,
    placeholder: "Start typing a name…",
    attempts: (n: number) => plural(n, "guess", "guesses"),
    legend: { correct: "Right", partial: "Partly", wrong: "Wrong", unknown: "Unknown", arrows: "Higher / lower" },
    footer: "Unofficial, free fan site. Characters and images © their owners.",
    credits: "Credits and notices",
    allGames: "All games",
    home: "Home",
    feedbackTitle: "Report or suggest",
    feedbackText: "A wrong character sheet, a bug, a universe to add, clues to rethink or an idea: fill in this form, it opens an issue on the project repository.",
    gamesNav: "Games",
    gamesTitle: "Pick your universe",
    gamesText: (n: number) => `One puzzle a day in each of the ${n} universes.`,
    collectionNav: "Collection",
    collectionTitle: "Your collection",
    collectionText: "Every character you find joins your collection, past puzzles included.",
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
    loadError: "Couldn't load the puzzle. Check your connection and reload the page.",
  },
} satisfies Record<Locale, unknown>;
