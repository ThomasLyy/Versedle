// Contenu des pages d'information (pied de page). Le texte reste ici pour être relu et traduit d'un seul coup d'œil.
import type { Locale } from "./i18n";
import { issuesUrl, SITE } from "./site";

export type Block = string | { list: string[] };
export type InfoContent = { title: string; intro: string; sections: { heading: string; body: Block[] }[] };

export const infoPages = ["how-to-play", "about", "updates", "donate", "support", "privacy", "terms", "copyright"] as const;
export type InfoPage = (typeof infoPages)[number];

const N = SITE.name;

/** Types d'entrée du journal, affichés en étiquette. */
export const changeKinds = {
  universe: { fr: "Nouvel univers", en: "New universe" },
  update: { fr: "Mise à jour d'univers", en: "Universe update" },
  feature: { fr: "Fonctionnalité", en: "Feature" },
} satisfies Record<string, Record<Locale, string>>;
export type ChangeKind = keyof typeof changeKinds;

/** Journal des nouveautés, le plus récent en premier. Ajouter une entrée à chaque mise en ligne notable. */
export const changelog: { date: string; title: Record<Locale, string>; items: { kind: ChangeKind; fr: string; en: string }[] }[] = [
  {
    date: "2027-01-02",
    title: { fr: "Versus : la course jusqu'à 8", en: "Versus: races for up to 8" },
    items: [
      { kind: "feature", fr: "Nouveau mode course : de 2 à 8 joueurs dans le même salon, chacun pour soi. Chaque manche rapporte des points selon la place, et le meilleur total gagne.", en: "New race mode: 2 to 8 players in the same room, everyone for themselves. Each round gives points by place, and the best total wins." },
      { kind: "feature", fr: "En duel comme en course, 60 secondes par essai : passé ce délai, la manche est perdue.", en: "In duels and races alike, 60 seconds per guess: after that, the round is lost." },
    ],
  },
  {
    date: "2026-12-24",
    title: { fr: "Tekken, Street Fighter et SoulCalibur", en: "Tekken, Street Fighter and SoulCalibur" },
    items: [
      { kind: "universe", fr: "Tekken, avec 72 combattants, du premier épisode à Tekken 8.", en: "Tekken, with 72 fighters, from the first game to Tekken 8." },
      { kind: "universe", fr: "Street Fighter, avec 89 combattants, de Ryu à Yasmine.", en: "Street Fighter, with 89 fighters, from Ryu to Yasmine." },
      { kind: "universe", fr: "SoulCalibur, avec 63 combattants, de Soul Edge à SoulCalibur VI.", en: "SoulCalibur, with 63 fighters, from Soul Edge to SoulCalibur VI." },
      { kind: "feature", fr: "Sur mobile, les longs titres d'univers (Umamusume, Summoner's War…) ne sont plus coupés.", en: "On mobile, long universe titles (Umamusume, Summoner's War…) are no longer cut off." },
      { kind: "feature", fr: "La recherche ignore la ponctuation et les lettres spéciales : « aki » trouve A.K.I., « groh » trouve Grøh.", en: "Search ignores punctuation and special letters: \"aki\" finds A.K.I., \"groh\" finds Grøh." },
    ],
  },
  {
    date: "2026-12-24",
    title: { fr: "Nikke, et des univers complétés", en: "Nikke, plus more complete universes" },
    items: [
      { kind: "universe", fr: "Goddess of Victory: Nikke, avec 214 Nikkes.", en: "Goddess of Victory: Nikke, with 214 Nikkes." },
      { kind: "update", fr: "Azur Lane : nouvel indice, la Chance (avec flèches), et 7 navires de plus.", en: "Azur Lane: new clue, Luck (with arrows), and 7 more ships." },
      { kind: "update", fr: "Guilty Gear : 7 personnages de plus (Justice, Kliff, Zappa, Order-Sol, Izuna, Dr. Paradigm, Delilah).", en: "Guilty Gear: 7 more characters (Justice, Kliff, Zappa, Order-Sol, Izuna, Dr. Paradigm, Delilah)." },
      { kind: "update", fr: "Animal Crossing : les 4 villageois de la mise à jour 3.0 (Mineru, Babil, Kala, Mara).", en: "Animal Crossing: the 4 villagers from update 3.0 (Mineru, Tulin, Cece, Viché)." },
      { kind: "update", fr: "Punishing: Gray Raven : Chaos rejoint le jeu, et BLACK★ROCK SHOOTER a son portrait.", en: "Punishing: Gray Raven: Chaos joins the game, and BLACK★ROCK SHOOTER has a portrait." },
      { kind: "update", fr: "Girls' Frontline est mis en pause : trop de personnages y ont les mêmes indices.", en: "Girls' Frontline is on hold: too many of its characters share the same clues." },
    ],
  },
  {
    date: "2026-12-24",
    title: { fr: "Pokémon : choisis tes générations", en: "Pokémon: choose your generations" },
    items: [
      { kind: "feature", fr: "Joue jusqu'à la génération de ton choix, de la 1re à la 8e, ou avec toutes. Chaque choix a son propre Pokémon du jour.", en: "Play up to the generation of your choice, from 1 to 8, or with all of them. Each choice has its own Pokémon of the day." },
      { kind: "feature", fr: "Un seul choix par énigme, fixé au premier essai. La collection est commune ; le classement ne compte que les parties avec toutes les générations.", en: "One choice per puzzle, locked from the first guess. The collection is shared; the leaderboard only counts games with all generations." },
      { kind: "feature", fr: "En versus aussi : le créateur du salon choisit les générations, pour les deux joueurs.", en: "In versus too: the room creator picks the generations, for both players." },
    ],
  },
  {
    date: "2026-12-18",
    title: { fr: "Versus : récap des manches et historique", en: "Versus: round recaps and match history" },
    items: [
      { kind: "feature", fr: "Quand ton adversaire trouve, tu sais en combien d'essais et combien il t'en reste.", en: "When your opponent finds the character, you see in how many guesses and how many you have left." },
      { kind: "feature", fr: "Égalité d'essais : au choix à la création du salon, manche nulle ou victoire du plus rapide. Tu peux toujours jouer jusqu'au même nombre d'essais que l'autre quand l'égalité compte.", en: "Same number of guesses: choose when creating the room, drawn round or fastest wins. When a tie counts, you can always play up to as many guesses as your opponent." },
      { kind: "feature", fr: "Récap de fin de manche avec les essais des deux joueurs, et bouton « Prêt » pour lancer la suite.", en: "End-of-round recap with both players' guesses, and a \"Ready\" button to start the next one." },
      { kind: "feature", fr: "Nouveau format Best of 3.", en: "New Best of 3 format." },
      { kind: "feature", fr: "Entre deux joueurs connectés : bilan des affrontements en fin de partie, et historique dans la page compte.", en: "Between two signed-in players: head-to-head record at the end of a game, and match history on the account page." },
    ],
  },
  {
    date: "2026-12-17",
    title: { fr: "Indices relus sur les wikis", en: "Clues checked against the wikis" },
    items: [
      { kind: "feature", fr: "Valeur « Inconnu » pour ta proposition et pour la réponse : la case est verte.", en: "\"Unknown\" for both your guess and the answer: the cell is green." },
      { kind: "update", fr: "One Piece : Haki complétés pour 27 personnages, primes absentes affichées « Aucune », Yamato classé Homme, Marco apparaît à Skypiea.", en: "One Piece: Haki filled in for 27 characters, missing bounties shown as \"None\", Yamato listed as Male, Marco debuts in Sky Island." },
      { kind: "update", fr: "Marvel, DC et X-Men : deux nouveaux indices, la couleur des cheveux et la taille (avec flèches).", en: "Marvel, DC and X-Men: two new clues, hair color and height (with arrows)." },
      { kind: "update", fr: "Pokémon : couleur corrigée pour 60 Méga-Évolutions et formes régionales, qui reprenaient celle de l'espèce (Goupix d'Alola est blanc, Méga-Dracaufeu X noir…).", en: "Pokémon: color fixed for 60 Mega Evolutions and regional forms that used their species' color (Alolan Vulpix is white, Mega Charizard X black…)." },
      { kind: "update", fr: "Dragon Ball : chaque forme a son propre portrait (Super Saiyan, Ultra Instinct, formes de Freezer et de Cell…).", en: "Dragon Ball: every form has its own portrait (Super Saiyan, Ultra Instinct, Frieza and Cell forms…)." },
      { kind: "update", fr: "Naruto : les personnages sans rang sont classés sous Genin, avec flèche.", en: "Naruto: characters without a rank sit below Genin, with an arrow." },
      { kind: "update", fr: "Star Wars : planète natale et espèce corrigées pour 7 personnages (Thrawn, Ventress, Satine…).", en: "Star Wars: homeworld and species fixed for 7 characters (Thrawn, Ventress, Satine…)." },
      { kind: "update", fr: "Gachas : indices qui n'aidaient presque jamais retirés (Collab sauf Summoners War, Augment, 2e éveil, Rénovation, Neural Upgrade).", en: "Gacha games: clues that almost never helped are gone (Collab except Summoners War, Augment, 2nd awakening, Retrofit, Neural Upgrade)." },
      { kind: "update", fr: "JoJo : 4 nationalités ajoutées (les D'Arby, Hot Pants, Ringo). Dragon Ball : Pilaf est Terrien. League of Legends : Amumu est Yordle et mort-vivant, Kayle et Morgana sont Humaines et Célestes.", en: "JoJo: 4 nationalities added (the D'Arbys, Hot Pants, Ringo). Dragon Ball: Pilaf is an Earthling. League of Legends: Amumu is a Yordle and undead, Kayle and Morgana are Human and Celestial." },
    ],
  },
  {
    date: "2026-12-16",
    title: { fr: "Succès, comptes, classement et versus", en: "Achievements, accounts, leaderboard and versus" },
    items: [
      { kind: "feature", fr: "Succès : 20 objectifs à décrocher en jouant, sur la page Succès.", en: "Achievements: 20 goals to unlock as you play, on the Achievements page." },
      { kind: "feature", fr: "Comptes facultatifs : connecte-toi avec Google ou Discord pour retrouver ta progression sur tous tes appareils.", en: "Optional accounts: sign in with Google or Discord to keep your progress on all your devices." },
      { kind: "feature", fr: "Classement du jour par univers : moins d'essais d'abord, puis le plus rapide. Réservé aux joueurs connectés.", en: "Daily leaderboard for each universe: fewest guesses first, then fastest. For signed-in players." },
      { kind: "feature", fr: "Versus : défie un ami en direct sur des persos tirés au hasard, jusqu'à 5 univers, en Best of 5, 7 ou 9. Sans compte, par simple lien.", en: "Versus: challenge a friend live on random characters, up to 5 universes, Best of 5, 7 or 9. No account needed, just a link." },
    ],
  },
  {
    date: "2026-12-15",
    title: { fr: "Terre du Milieu", en: "Middle-earth" },
    items: [
      { kind: "universe", fr: "La Terre du Milieu, avec 69 personnages des trilogies du Hobbit et du Seigneur des Anneaux.", en: "Middle-earth, with 69 characters from The Hobbit and The Lord of the Rings film trilogies." },
    ],
  },
  {
    date: "2026-12-15",
    title: { fr: "Disney, Monster Hunter et Harry Potter", en: "Disney, Monster Hunter and Harry Potter" },
    items: [
      { kind: "universe", fr: "Disney, avec 148 personnages de 30 grands classiques : princesses, princes charmants, héros, acolytes et méchants.", en: "Disney, with 148 characters from 30 classics: princesses, Prince Charmings, heroes, sidekicks and villains." },
      { kind: "universe", fr: "Monster Hunter, avec 211 grands monstres des jeux principaux.", en: "Monster Hunter, with 211 large monsters from the main games." },
      { kind: "universe", fr: "Harry Potter, avec 171 sorciers, moldus et créatures des 7 livres et des films Animaux fantastiques.", en: "Harry Potter, with 171 wizards, Muggles and creatures from the 7 books and the Fantastic Beasts films." },
    ],
  },
  {
    date: "2026-12-15",
    title: { fr: "Énigmes précédentes et partage", en: "Past puzzles and sharing" },
    items: [
      { kind: "feature", fr: "Deux boutons sous la bannière de chaque univers : énigmes précédentes et collection.", en: "Two buttons under each universe banner: past puzzles and collection." },
      { kind: "feature", fr: "Partage retravaillé : la feuille de partage du téléphone, ou le presse-papier sur ordinateur.", en: "Reworked sharing: your phone's share sheet, or the clipboard on a computer." },
    ],
  },
  {
    date: "2026-12-13",
    title: { fr: "Dota 2, Animal Crossing et Guilty Gear", en: "Dota 2, Animal Crossing and Guilty Gear" },
    items: [
      { kind: "universe", fr: "Dota 2, avec ses 128 héros.", en: "Dota 2, with all 128 heroes." },
      { kind: "universe", fr: "Animal Crossing, avec 413 villageois de New Horizons.", en: "Animal Crossing, with 413 villagers from New Horizons." },
      { kind: "universe", fr: "Guilty Gear, avec 44 personnages.", en: "Guilty Gear, with 44 characters." },
    ],
  },
  {
    date: "2026-12-11",
    title: { fr: "Réclamation", en: "Copyright claims" },
    items: [
      { kind: "feature", fr: "Nouvelle page Réclamation pour les ayants droit.", en: "New Copyright claims page for rights holders." },
    ],
  },
  {
    date: "2026-12-10",
    title: { fr: "Pokémon", en: "Pokémon" },
    items: [
      { kind: "update", fr: "Un type proposé qui correspond à l'autre type de la réponse s'affiche désormais en orange.", en: "A guessed type that matches the answer's other type now shows in orange." },
    ],
  },
  {
    date: "2026-12-01",
    title: { fr: "Lancement", en: "Launch" },
    items: [
      { kind: "feature", fr: "Une énigme par jour pour chaque univers, la même pour tout le monde, renouvelée à minuit (heure de Paris).", en: "One puzzle a day for each universe, the same for everyone, renewed at midnight (Paris time)." },
      { kind: "feature", fr: "Univers jeu vidéo, anime / manga, gacha, comics et films & séries, avec un filtre par catégorie et une recherche.", en: "Video game, anime / manga, gacha, comics and films & series universes, with a category filter and a search bar." },
      { kind: "feature", fr: "Énigmes précédentes rejouables, statistiques et série de victoires par univers.", en: "Replayable past puzzles, stats and win streak for each universe." },
      { kind: "feature", fr: "Une collection par univers : chaque perso trouvé y prend sa place.", en: "A collection for each universe: every character you find takes their place in it." },
      { kind: "feature", fr: "Partage du résultat sans dévoiler la réponse.", en: "Share your result without spoiling the answer." },
      { kind: "feature", fr: "Site en français et en anglais.", en: "Site available in French and English." },
    ],
  },
];

export const pages: Record<InfoPage, Record<Locale, InfoContent>> = {
  "how-to-play": {
    fr: {
      title: "Comment jouer",
      intro: `Chaque jour, ${N} cache un personnage dans chaque univers. À toi de le retrouver avec le moins d'essais possible.`,
      sections: [
        {
          heading: "Le principe",
          body: [
            { list: [
              "Choisis un univers sur l'accueil.",
              "Tape le nom d'un personnage : la liste propose les noms au fil de la frappe.",
              "Chaque essai révèle une ligne d'indices qui compare ton personnage à celui du jour.",
              "Recoupe les indices et recommence jusqu'à trouver. Le nombre d'essais n'est pas limité.",
            ] },
          ],
        },
        {
          heading: "Lire les indices",
          body: [
            { list: [
              "Vert : la valeur est exacte.",
              "Orange : en partie juste (par exemple un des deux types, ou une affiliation sur plusieurs).",
              "Rouge : la valeur ne correspond pas.",
              "Gris : la valeur est inconnue pour l'un des deux personnages, elle ne donne aucun indice. Inconnue pour les deux : la case est verte.",
              "Flèche ↑ ou ↓ : pour les valeurs ordonnées (taille, génération, prime, 1re apparition…), la réponse est plus haute ou plus basse.",
            ] },
          ],
        },
        {
          heading: "Une énigme par jour",
          body: [
            "La réponse change à minuit, heure de Paris, et elle est la même pour tout le monde. Un personnage ne revient qu'après que toute la liste de l'univers est passée.",
            "Les énigmes des jours précédents restent jouables depuis la page de chaque univers. Elles ne comptent pas dans ta série.",
          ],
        },
        {
          heading: "Statistiques et partage",
          body: [
            "Tes parties, ta série et ton record sont enregistrés dans ton navigateur. Le compte est facultatif : il les garde sur tous tes appareils. Le bouton Partager copie ton score sans dévoiler la réponse.",
          ],
        },
      ],
    },
    en: {
      title: "How to play",
      intro: `Every day, ${N} hides one character in each universe. Find it in as few guesses as you can.`,
      sections: [
        {
          heading: "The idea",
          body: [
            { list: [
              "Pick a universe on the home page.",
              "Type a character's name: the list suggests names as you type.",
              "Each guess reveals a row of clues comparing your character with today's.",
              "Cross-check the clues and keep guessing until you find it. There is no guess limit.",
            ] },
          ],
        },
        {
          heading: "Reading the clues",
          body: [
            { list: [
              "Green: the value is right.",
              "Orange: partly right (for example one of two types, or one affiliation out of several).",
              "Red: the value doesn't match.",
              "Grey: the value is unknown for one of the two characters and gives no clue. Unknown for both: the cell is green.",
              "Arrow ↑ or ↓: for ordered values (height, generation, bounty, debut…), the answer is higher or lower.",
            ] },
          ],
        },
        {
          heading: "One puzzle a day",
          body: [
            "The answer changes at midnight, Paris time, and is the same for everyone. A character only comes back once the whole list of the universe has been used.",
            "Past puzzles stay playable from each universe's page. They don't count toward your streak.",
          ],
        },
        {
          heading: "Stats and sharing",
          body: [
            "Your games, streak and best are stored in your browser. An account is optional: it keeps them on all your devices. The Share button copies your score without spoiling the answer.",
          ],
        },
      ],
    },
  },
  about: {
    fr: {
      title: `À propos de ${N}`,
      intro: `${N} est un jeu de devinettes quotidien, gratuit et sans compte obligatoire, inspiré de Wordle, autour des personnages de jeux vidéo, d'anime, de manga, de gachas, de comics, de films et de séries.`,
      sections: [
        {
          heading: "Le projet",
          body: [
            "Un fan site non officiel et non commercial, fait par des fans pour des fans. Chaque univers a ses propres indices, choisis pour qu'on puisse raisonner (élément, affiliation, rang, première apparition…).",
            "D'autres univers arrivent régulièrement : autres jeux, mangas, films et séries. Les nouveautés sont listées sur la page Nouveautés.",
          ],
        },
        {
          heading: "Les données",
          body: [
            "Les fiches viennent de sources publiques maintenues par les communautés : PokeAPI, AniList, Data Dragon (Riot Games), Meraki Analytics, valorant-api.com, dota2.com (Valve), OpenDota, Kiranico, ACNHAPI, Nookipedia, guiltygear.com (Arc System Works), Dustloop, Wavu Wiki, SuperCombo, les sites officiels de Bandai Namco, OverFast API, superhero-api, Star Wars Databank, Middle-earth Film Saga, Project Amber, encore.moe, Enka.Network, ArknightsGameData, Atlas Academy, AzurLaneTools, Nikke-db, umapyoi.net, SWARFARM, IOP Wiki, GRAY RAVENS, les wikis Fandom, le wiki miHoYo et JoJo Wiki. Merci à elles.",
            "Une erreur dans une fiche ? Signale-la depuis la page Support.",
          ],
        },
        {
          heading: "Crédits",
          body: ["Fan site non officiel. Personnages et images © leurs ayants droit (The Pokémon Company, Masashi Kishimoto, Eiichirō Oda, Akira Toriyama, Hirohiko Araki, Kōhei Horikoshi, Hiro Mashima, HoYoverse, Kuro Games, Hypergryph, Yostar, Aniplex, TYPE-MOON, Cygames, Com2uS, Sunborn, Manjuu, Arc System Works, Bandai Namco, Capcom, Nintendo, Valve, Marvel, DC, Riot Games, Blizzard Entertainment, Lucasfilm, Warner Bros., New Line Cinema, Middle-earth Enterprises).", `${N} ` + "n'est pas approuvé par Riot Games et ne reflète pas les opinions de Riot Games ni de quiconque participe officiellement à la production ou à la gestion des propriétés de Riot Games. Riot Games et toutes les propriétés associées sont des marques ou des marques déposées de Riot Games, Inc."],
        },
      ],
    },
    en: {
      title: `About ${N}`,
      intro: `${N} is a free daily guessing game, no account required, inspired by Wordle, about characters from video games, anime, manga, gachas, comics, films and series.`,
      sections: [
        {
          heading: "The project",
          body: [
            "An unofficial, non-commercial fan site, made by fans for fans. Each universe has its own clues, picked so you can reason your way to the answer (element, affiliation, rank, debut…).",
            "More universes are on the way: more games, manga, films and series. New additions are listed on the Updates page.",
          ],
        },
        {
          heading: "The data",
          body: [
            "Character sheets come from public, community-maintained sources: PokeAPI, AniList, Data Dragon (Riot Games), Meraki Analytics, valorant-api.com, dota2.com (Valve), OpenDota, Kiranico, ACNHAPI, Nookipedia, guiltygear.com (Arc System Works), Dustloop, Wavu Wiki, SuperCombo, the official Bandai Namco sites, OverFast API, superhero-api, Star Wars Databank, Middle-earth Film Saga, Project Amber, encore.moe, Enka.Network, ArknightsGameData, Atlas Academy, AzurLaneTools, Nikke-db, umapyoi.net, SWARFARM, IOP Wiki, GRAY RAVENS, Fandom wikis, the miHoYo wiki and JoJo Wiki. Thank you to all of them.",
            "Found a mistake in a sheet? Report it from the Support page.",
          ],
        },
        {
          heading: "Credits",
          body: ["Unofficial fan site. Characters and images © their owners (The Pokémon Company, Masashi Kishimoto, Eiichirō Oda, Akira Toriyama, Hirohiko Araki, Kōhei Horikoshi, Hiro Mashima, HoYoverse, Kuro Games, Hypergryph, Yostar, Aniplex, TYPE-MOON, Cygames, Com2uS, Sunborn, Manjuu, Arc System Works, Bandai Namco, Capcom, Nintendo, Valve, Marvel, DC, Riot Games, Blizzard Entertainment, Lucasfilm, Warner Bros., New Line Cinema, Middle-earth Enterprises).", `${N} ` + "isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc."],
        },
      ],
    },
  },
  updates: {
    fr: { title: "Nouveautés", intro: `Les changements de ${N}, du plus récent au plus ancien.`, sections: [] },
    en: { title: "Updates", intro: `What changed on ${N}, newest first.`, sections: [] },
  },
  donate: {
    fr: {
      title: "Soutenir",
      intro: `${N} est gratuit et sans publicité. Si le jeu te plaît, un don aide à le garder en ligne.`,
      sections: [
        {
          heading: "À quoi sert un don",
          body: [
            { list: [
              "Payer l'hébergement, la base de données et le nom de domaine.",
              "Garder le site sans publicité, et toutes les énigmes gratuites.",
              "Ajouter de nouveaux univers et de nouveaux modes de jeu.",
            ] },
          ],
        },
        {
          heading: "Faire un don",
          body: [
            `Sur Ko-fi : ${SITE.donate}. Un don ponctuel ou mensuel, du montant que tu veux, sans créer de compte. Le paiement passe par PayPal ou par carte, chez Ko-fi : ${N} ne voit jamais tes coordonnées bancaires.`,
            "Un don ne débloque rien dans le jeu : tout le monde joue avec les mêmes énigmes. Merci !",
          ],
        },
      ],
    },
    en: {
      title: "Support us",
      intro: `${N} is free and ad-free. If you enjoy it, a donation helps keep it online.`,
      sections: [
        {
          heading: "What donations pay for",
          body: [
            { list: [
              "Hosting, the database and the domain name.",
              "Keeping the site ad-free, with every puzzle free.",
              "New universes and new game modes.",
            ] },
          ],
        },
        {
          heading: "Make a donation",
          body: [
            `On Ko-fi: ${SITE.donate}. A one-time or monthly donation, any amount, no account needed. Payment goes through PayPal or card, on Ko-fi: ${N} never sees your payment details.`,
            "A donation doesn't unlock anything in the game: everyone plays the same puzzles. Thank you!",
          ],
        },
      ],
    },
  },
  support: {
    fr: {
      title: "Support",
      intro: "Un bug, une fiche erronée, une idée d'univers ? Voici comment nous joindre.",
      sections: [
        {
          heading: "Signaler un problème ou proposer une idée",
          body: [
            `Le plus simple : le formulaire « Signaler ou proposer » (lien en bas de page), qui prépare le ticket pour toi. Sinon, ouvre directement un ticket sur GitHub : ${issuesUrl}. Indique l'univers, la date de l'énigme et ce que tu attendais. Une capture d'écran aide beaucoup.`,
          ],
        },
        {
          heading: "Avant d'écrire",
          body: [
            { list: [
              "Ta progression a disparu ? Sans compte, elle est enregistrée dans ton navigateur : elle ne suit pas d'un appareil à l'autre et disparaît si tu effaces les données du site ou navigues en privé. Connecte-toi (page Compte) pour la garder partout.",
              "L'énigme n'a pas changé ? Elle change à minuit, heure de Paris : recharge la page.",
            ] },
          ],
        }
      ],
    },
    en: {
      title: "Support",
      intro: "A bug, a wrong character sheet, an idea for a universe? Here's how to reach us.",
      sections: [
        {
          heading: "Report a problem or suggest an idea",
          body: [
            `The easiest way: the "Report or suggest" form (link at the bottom of the page), which prepares the issue for you. Or open an issue directly on GitHub: ${issuesUrl}. Mention the universe, the puzzle date and what you expected. A screenshot helps a lot.`,
          ],
        },
        {
          heading: "Before you write",
          body: [
            { list: [
              "Lost your progress? Without an account, it's stored in your browser: it doesn't follow you across devices and is lost if you clear the site's data or browse privately. Sign in (Account page) to keep it everywhere.",
              "Puzzle didn't change? It changes at midnight, Paris time: reload the page.",
            ] },
          ],
        }
      ],
    },
  },
  privacy: {
    fr: {
      title: "Confidentialité",
      intro: `${N} se joue sans compte. Le compte est facultatif, et la fréquentation n'est mesurée qu'avec ton accord.`,
      sections: [
        {
          heading: "Ce qui est enregistré",
          body: [
            "Sans compte, tes parties (essais, victoires, série, collection, succès) sont enregistrées uniquement dans le stockage local de ton navigateur (localStorage) et ne sont pas envoyées à nos serveurs. Ton choix sur les cookies y est aussi gardé, pendant 6 mois. Tu peux les effacer à tout moment en supprimant les données du site dans ton navigateur.",
          ],
        },
        {
          heading: "Si tu joues en versus",
          body: [
            "Le versus fonctionne sans compte. Pour faire jouer la partie, nous gardons le pseudo que tu choisis (visible par les autres joueurs du salon), tes essais et leur heure, et un cookie propre au salon, strictement nécessaire pour te reconnaître pendant la partie. Le salon et tout son contenu sont effacés après une heure sans activité. Ton navigateur garde seulement le résultat (gagné ou perdu) pour les succès, et le pseudo utilisé, pour le proposer la prochaine fois.",
            "Si ton adversaire et toi êtes tous les deux connectés à un compte, le résultat de la partie (date, pseudos, score) est gardé pour votre historique d'affrontements, visible de vous deux seulement. Il est effacé si l'un de vous supprime son compte.",
          ],
        },
        {
          heading: "Si tu crées un compte",
          body: [
            "Le compte est facultatif. Il sert à retrouver ta progression sur tous tes appareils, à figurer au classement du jour et à garder tes résultats de versus.",
            { list: [
              "Connexion : avec Google, Discord ou Facebook. Nous ne recevons aucun mot de passe. Nous gardons l'identifiant de ton compte chez ce service, ton adresse e-mail et le nom transmis par ce service. Ce nom et ton e-mail ne sont jamais affichés sur le site.",
              "Pseudo : celui que tu choisis. Il est public, dans les classements et en versus.",
              "Parties : essais, victoires, collection, avec leur date, et pour l'énigme du jour l'heure de tes essais (pour départager le classement).",
              "Sécurité : l'adresse IP et le navigateur liés à tes sessions de connexion, et des compteurs anti-abus.",
              "Cookies : un cookie de session, strictement nécessaire à la connexion. Il n'est pas soumis à ton accord et ne sert à rien d'autre.",
              "Hébergement : base de données Scaleway, en France. Aucune revente, aucun partage, aucune publicité.",
              "Durée : jusqu'à la suppression de ton compte.",
            ] },
            "Tu peux supprimer ton compte à tout moment depuis la page Compte : tout est effacé, définitivement. Cette page sert aussi de procédure de suppression des données pour les connexions via Facebook. Tu as aussi un droit d'accès, de rectification et d'opposition : écris-nous via la page Support.",
          ],
        },
        {
          heading: "Cookies et mesure d'audience",
          body: [
            "Aucun cookie publicitaire. Si tu l'acceptes, et seulement dans ce cas, nous utilisons Google Analytics 4 pour savoir combien de personnes jouent et à quels univers :",
            { list: [
              "Ce qui est mesuré : pages vues, provenance de la visite, type d'appareil et de navigateur, pays ou ville approximatifs, parties commencées, trouvées, révélées ou partagées, avec l'univers, le nombre d'essais et s'il s'agit de l'énigme du jour ou d'une énigme passée ; créations de compte, avec le service de connexion utilisé ; versus créés (nombre d'univers et de manches), rejoints et terminés (gagné ou perdu) ; succès débloqués. Jamais ton pseudo ni ton compte.",
              "Cookies déposés : _ga et _ga_…, un identifiant aléatoire gardé 13 mois au plus. Google conserve ensuite les données de mesure 14 mois.",
              "Destinataire : Google, qui peut traiter ces données hors de l'Union européenne, notamment aux États-Unis. Les fonctions publicitaires sont désactivées.",
              "Si tu refuses : rien n'est chargé ni envoyé à Google, et le jeu fonctionne pareil.",
            ] },
            "Tu peux changer d'avis à tout moment avec le lien « Cookies » en bas de page. Refuser arrête la mesure et efface ces cookies.",
          ],
        },
        {
          heading: "Hébergement",
          body: [
            "Le site est hébergé en France, à Paris, par Scaleway. Comme pour tout site web, l'hébergeur peut conserver des journaux techniques (adresse IP, page demandée, date) pour assurer la sécurité et le bon fonctionnement du service. Nous ne les utilisons pas pour te suivre.",
          ],
        },
        {
          heading: "Contact",
          body: ["Pour toute question sur cette page, passe par la page Support."],
        },
      ],
    },
    en: {
      title: "Privacy",
      intro: `${N} can be played without an account. Accounts are optional, and traffic is only measured with your consent.`,
      sections: [
        {
          heading: "What is stored",
          body: [
            "Without an account, your games (guesses, wins, streak, collection, achievements) are stored only in your browser's local storage (localStorage) and aren't sent to our servers. Your cookie choice is kept there too, for 6 months. You can erase them at any time by clearing the site's data in your browser.",
          ],
        },
        {
          heading: "If you play versus",
          body: [
            "Versus works without an account. To run the game, we keep the username you choose (shown to the other players in the room), your guesses and their time, and a cookie for that room, strictly needed to recognize you during the game. The room and everything in it are erased after one hour without activity. Your browser only keeps the result (won or lost) for achievements, and the username you used, to suggest it next time.",
            "If you and your opponent are both signed in, the game's result (date, usernames, score) is kept for your match history, visible only to the two of you. It is erased if either of you deletes their account.",
          ],
        },
        {
          heading: "If you create an account",
          body: [
            "Accounts are optional. They keep your progress on all your devices, put you on the daily leaderboard and keep your versus results.",
            { list: [
              "Sign-in: with Google, Discord or Facebook. We never receive a password. We keep your account identifier at that service, your email address and the name that service sends. That name and your email are never shown on the site.",
              "Username: the one you choose. It is public, on leaderboards and in versus.",
              "Games: guesses, wins, collection, with their date, and for today's puzzle the time of your guesses (to break leaderboard ties).",
              "Security: the IP address and browser tied to your sign-in sessions, and anti-abuse counters.",
              "Cookies: one session cookie, strictly needed to stay signed in. It doesn't require your consent and is used for nothing else.",
              "Hosting: Scaleway database, in France. No selling, no sharing, no advertising.",
              "Retention: until you delete your account.",
            ] },
            "You can delete your account at any time from the Account page: everything is erased, for good. That page is also the data deletion procedure for Facebook sign-ins. You also have a right of access, correction and objection: write to us through the Support page.",
          ],
        },
        {
          heading: "Cookies and analytics",
          body: [
            "No advertising cookies. If you accept, and only then, we use Google Analytics 4 to know how many people play and which universes they pick:",
            { list: [
              "What is measured: page views, where the visit came from, device and browser type, approximate country or city, games started, found, revealed or shared, with the universe, the number of guesses and whether it was today's puzzle or a past one; account sign-ups, with the sign-in service used; versus games created (number of universes and rounds), joined and finished (won or lost); achievements unlocked. Never your username or your account.",
              "Cookies set: _ga and _ga_…, a random identifier kept for 13 months at most. Google then keeps the measurement data for 14 months.",
              "Recipient: Google, which may process this data outside the European Union, including in the United States. Advertising features are turned off.",
              "If you refuse: nothing is loaded from or sent to Google, and the game works the same.",
            ] },
            "You can change your mind at any time with the \"Cookies\" link at the bottom of the page. Refusing stops the measurement and deletes these cookies.",
          ],
        },
        {
          heading: "Hosting",
          body: [
            "The site is hosted in Paris, France, by Scaleway. As with any website, the host may keep technical logs (IP address, requested page, date) for security and to keep the service running. We don't use them to track you.",
          ],
        },
        {
          heading: "Contact",
          body: ["For any question about this page, use the Support page."],
        },
      ],
    },
  },
  terms: {
    fr: {
      title: "Conditions d'utilisation",
      intro: `En utilisant ${N}, tu acceptes ces quelques règles simples.`,
      sections: [
        {
          heading: "Le service",
          body: [
            `${N} est un jeu gratuit, proposé tel quel, sans garantie de disponibilité ni d'exactitude des fiches. Il peut évoluer, ajouter ou retirer des univers à tout moment.`,
          ],
        },
        {
          heading: "Propriété intellectuelle",
          body: [
            "Fan site non officiel, sans lien avec les éditeurs, studios et auteurs cités. Les noms, personnages et images appartiennent à leurs ayants droit respectifs et sont utilisés à titre non commercial, pour un usage de fan. Sur simple demande d'un ayant droit (page Réclamation), le contenu concerné est retiré.",
            `Le code source de ${N} est publié sur GitHub sous licence MIT. Elle ne couvre que le code, pas les personnages ni les images.`,
          ],
        },
        {
          heading: "Bon usage",
          body: ["Pas d'aspiration massive du site ni d'utilisation qui en perturbe le fonctionnement."],
        },
        {
          heading: "Modifications",
          body: ["Ces conditions peuvent être mises à jour ; la version en ligne fait foi."],
        },
      ],
    },
    en: {
      title: "Terms of use",
      intro: `By using ${N}, you agree to these few simple rules.`,
      sections: [
        {
          heading: "The service",
          body: [
            `${N} is a free game, provided as is, with no guarantee of availability or of the accuracy of character sheets. It may change, add or remove universes at any time.`,
          ],
        },
        {
          heading: "Intellectual property",
          body: [
            "Unofficial fan site, not affiliated with the publishers, studios and authors mentioned. Names, characters and images belong to their respective owners and are used non-commercially, as fan use. On request from a rights holder (Copyright claims page), the content concerned is removed.",
            `${N}'s source code is published on GitHub under the MIT license. It covers the code only, not the characters or images.`,
          ],
        },
        {
          heading: "Fair use",
          body: ["No mass scraping of the site and no use that disrupts it."],
        },
        {
          heading: "Changes",
          body: ["These terms may be updated; the online version applies."],
        },
      ],
    },
  },
  copyright: {
    fr: {
      title: "Réclamation",
      intro: `Tu représentes un ayant droit et un contenu de ${N} te pose problème ? Il sera retiré.`,
      sections: [
        {
          heading: "Notre démarche",
          body: [
            `${N} est un fan site non officiel, gratuit, sans publicité et sans but commercial. Les noms, personnages et images appartiennent à leurs ayants droit respectifs ; ils ne sont utilisés que pour faire vivre le jeu.`,
          ],
        },
        {
          heading: "Faire une réclamation",
          body: [
            `Ouvre un ticket sur GitHub : ${issuesUrl}, avec le titre « Réclamation ». Indique :`,
            { list: [
              "l'ayant droit que tu représentes ;",
              "le contenu concerné (univers, personnage, image) ou son adresse sur le site ;",
              "ce que tu demandes : retrait d'une image, d'un personnage ou d'un univers entier.",
            ] },
            "Les réclamations sont traitées en priorité : le contenu est retiré dès la demande vérifiée, sans discussion.",
          ],
        },
      ],
    },
    en: {
      title: "Copyright claims",
      intro: `Do you represent a rights holder with a concern about content on ${N}? It will be removed.`,
      sections: [
        {
          heading: "Our approach",
          body: [
            `${N} is an unofficial fan site: free, ad-free and non-commercial. Names, characters and images belong to their respective owners; they are used only to make the game work.`,
          ],
        },
        {
          heading: "Filing a claim",
          body: [
            `Open an issue on GitHub: ${issuesUrl}, titled "Copyright claim". Include:`,
            { list: [
              "the rights holder you represent;",
              "the content concerned (universe, character, image) or its address on the site;",
              "what you request: removal of an image, a character or a whole universe.",
            ] },
            "Claims are handled first: the content is removed as soon as the request is verified, no questions asked.",
          ],
        },
      ],
    },
  },
};
