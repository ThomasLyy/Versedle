# Versedle

**Un personnage à deviner chaque jour, dans chaque univers.** Jeux vidéo, anime, manga, gachas… et bientôt films et séries.

Le principe s'inspire de Wordle. Tu proposes un personnage et chaque essai révèle une ligne d'indices qui le compare au personnage du jour :

- vert : exact ;
- orange : en partie ;
- gris : inconnu ;
- flèches : plus haut ou plus bas.

L'énigme est la même pour tout le monde et change à minuit (heure de Paris). Pas de compte : la progression reste dans le navigateur.

## Univers

L'accueil présente le concept ; le bouton Jouer mène à la liste des univers (`/games`), triée par ordre alphabétique, avec un filtre par catégorie et une recherche.

| Catégorie | Univers |
| --- | --- |
| Anime / Manga | Dragon Ball Z · GT · Super, Fairy Tail, JoJo's Bizarre Adventure, My Hero Academia, Naruto, One Piece, Pokémon |
| Jeu vidéo | Animal Crossing, Dota 2, Guilty Gear, League of Legends, Monster Hunter, Overwatch, Pokémon, SoulCalibur, Street Fighter, Tekken, Valorant et tous les gachas |
| Comics | DC Comics, Marvel, X-Men |
| Films & séries | Star Wars |
| Gacha | Arknights, Azur Lane, Fate/Grand Order, Genshin Impact, Goddess of Victory: Nikke, Honkai Impact 3rd, Honkai: Star Rail, Punishing: Gray Raven, Summoner's War, Umamusume, Wuthering Waves, Zenless Zone Zero |

Girls' Frontline est prêt mais masqué (`HIDDEN` dans `src/games/index.ts`) : trop de personnages aux indices identiques.

**Fonctionnalités :**
- énigmes des jours passés rejouables ;
- statistiques et série de victoires par univers ;
- partage sans divulgâcher ;
- site en français et en anglais.
- pages d'information : comment jouer, nouveautés, à propos, support, confidentialité, conditions ;
- formulaire « Signaler ou proposer » qui ouvre un ticket GitHub pré-rempli (`/feedback`).

## Démarrer

Prérequis : Node 22.18 ou plus récent.

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run lint
npm run build    # vérifie aussi les calendriers
```

## Organisation

| Chemin | Rôle |
| --- | --- |
| `src/games/index.ts` | Définition de chaque univers : catégories, indices, couleur, persos vedettes |
| `src/games/<slug>/characters.json` | Fiches des personnages (générées, commitées) |
| `src/games/<slug>/schedule.json` | Calendrier des réponses, tiré d'avance |
| `public/characters/<slug>/` | Portraits (160 px, webp) |
| `scripts/fetch-<slug>.mjs` | Téléchargement des données d'un univers depuis sa source |
| `scripts/data/<slug>.mjs` | Univers écrits à la main (un perso par ligne) ; portraits récupérés par `scripts/fetch-curated.mjs` |
| `src/lib/game.ts` | Moteur : comparaison des indices, calendrier, traductions |
| `src/lib/pages.ts` | Textes des pages d'information et journal des nouveautés |
| `src/lib/site.ts` | Nom et liens du site |

**Données :**
- `npm run data:<slug>` met à jour les fiches et les portraits d'un univers, puis prolonge son calendrier.
- Les réponses sont tirées d'avance, et chaque personnage passe une fois par cycle.
- Les jours passés ne changent jamais : un personnage ajouté n'apparaît que dans la suite.
- Le build échoue s'il reste moins de 60 jours de calendrier.

**Sources :**
- PokeAPI, AniList, Data Dragon (Riot Games), Meraki Analytics, valorant-api.com, dota2.com (Valve), OpenDota, Kiranico, ACNHAPI, guiltygear.com (Arc System Works), Dustloop, Wavu Wiki, SuperCombo, Bandai Namco, OverFast API, superhero-api, Star Wars Databank.
- Project Amber, encore.moe, Enka.Network, ArknightsGameData, Atlas Academy, umapyoi.net, SWARFARM, IOP Wiki, GRAY RAVENS.
- Les wikis Fandom, le wiki miHoYo et JoJo Wiki.

## Contribuer

Le flux de travail : branches `feat/`, `fix/`… → PR vers `dev` → PR vers `main`. Un merge sur `main` déploie la production sur Scaleway (Paris) après la CI. Pour ajouter un univers, corriger une fiche ou proposer une idée, voir [CONTRIBUTING.md](CONTRIBUTING.md). La suite est décrite dans [ROADMAP.md](ROADMAP.md), le travail en cours dans [TODO.md](TODO.md).

## Mentions

Fan site non officiel et non commercial, sans lien avec les éditeurs, studios et auteurs cités. Personnages, noms et images © leurs ayants droit respectifs.

Code sous licence [MIT](LICENSE). La licence ne couvre ni les personnages ni les images.
