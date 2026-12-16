# À faire

Liste de travail à court terme. Cocher ou supprimer une ligne une fois traitée. La vision à plus long terme est dans `ROADMAP.md`.

## Où on en est (15 décembre 2026)

- Le site est en ligne sur `https://versedle.net` (Scaleway, déployé à chaque merge sur `main`).
- Le SEO est en production : sitemap, robots, hreflang, images de partage, données structurées.
- Google Analytics est actif depuis le 16 décembre (bandeau cookies, mesure après accord) ; la Search Console est en place.
- Univers masqués (`HIDDEN` dans `src/games/index.ts`) : Nikke, Bleach.
- Sortis le 15 décembre : Disney (148), Monster Hunter (211), Harry Potter (171), Terre du Milieu (69).
- Boutons « Énigmes précédentes » / « Ta collection » sous la bannière et partage retravaillé : en ligne, **pas testés sur téléphone**.
- Les images des wikis Fandom se téléchargent désormais (`FANDOM_HEADERS` dans `scripts/lib.mjs`, autorisé par le propriétaire). Vérifié le 15 décembre sur les wikis Dragon Ball, LOTR, Nikke, Guilty Gear, Tekken, Street Fighter et SoulCalibur.

Pour reprendre : d'abord « Univers demandés » (Tekken, Street Fighter, SoulCalibur), puis « Débloqués par les images Fandom ».

## Univers demandés (15 décembre 2026)

Le propriétaire a demandé Tekken, Street Fighter et SoulCalibur. Rien n'est commencé, sauf l'étude des sources.

- [ ] **Faire valider les indices avant de construire.** Proposition :
  - commun : Genre, Origine (pays), Style de combat regroupé (Karaté, Boxe, Lutte, Kung-fu…), Taille (triée), Premier jeu (trié) ;
  - Tekken : + Espèce (Humain, Démon, Robot, Animal…) ;
  - Street Fighter : + Groupe sanguin ;
  - SoulCalibur : Arme (type) à la place du style, + Alignement si le wiki le donne.
  - Puis vérifier les doublons et ajouter un indice si besoin, comme pour les autres univers.
- [ ] **Roster :** persos jouables des jeux principaux, invités compris (Akuma, Noctis, Geralt…). Faire trancher par le propriétaire.
- [ ] **Sources :** infobox des wikis Fandom `tekken`, `streetfighter`, `soulcalibur` (API MediaWiki, `mediawiki()` dans `scripts/lib.mjs`).
  - Tekken : `gender`, `species`, `origin`, `style`, `height`, `game`, `hair`, `blood type`, `status`.
  - Street Fighter : `birthplace`, `height`, `bloodtype`, `style`, `hair`, `eyes`.
  - SoulCalibur : `name`, `games`… (champs à relever, l'infobox est longue).
  - Portraits : champ `image` de l'infobox, à contrôler sur planche contact.
- [ ] Noms français : les jeux gardent les noms anglais, sauf exceptions à relever.

## Univers demandés (16 décembre 2026)

- [ ] **Final Fantasy :** les jeux principaux, du I au dernier, sans les MMO (XI, XIV) ni Brave Exvius. Indices et source à étudier.
- [ ] **Super Smash Bros. :** le roster complet, pour réunir les persos Nintendo (et invités) au même endroit. Indices et source à étudier.

## Débloqués par les images Fandom

- [ ] **Dragon Ball :** décommenter `IMAGE_WIKI` dans `scripts/data/dragon-ball.mjs` et relancer : les 47 portraits par forme sont déjà choisis.
- [ ] **Guilty Gear :** ajouter les 9 persos absents faute de portrait (Justice, Kliff, Zappa, Order-Sol, Izuna, Dr. Paradigm, Chimaki, Fanny, Delilah) avec les images du wiki `guiltygear`.
- [ ] **Nikke :** compléter les 96 portraits manquants (`scripts/fetch-nikke.mjs`, wiki Fandom), puis le sortir de `HIDDEN`.

## Analytics et référencement

Fait le 16 décembre : Search Console (domaine validé, sitemap envoyé, liée à GA4), propriété GA4 (sans partage, conservation 14 mois), dimensions personnalisées, secret `GA_ID`, mise en ligne. Les mesures supplémentaires (mode, inscriptions, versus, succès) sont sur `feat/succes`.

- [ ] **Événements de jeu absents du « Temps réel »** : `page_view` arrive, mais pas `puzzle_start` ni `puzzle_win` (16 décembre). Le site les envoie bien (vérifié dans le navigateur). À trancher avec F12 → Réseau → filtre `collect` : requête avec `en=puzzle_start` ou pas (bloqueur, protection anti-pistage).
- [ ] **Refus :** cliquer Refuser, jouer, vérifier qu'aucune requête ne part vers `google-analytics.com`.
- [ ] **Événements clés :** marquer `puzzle_win` (Admin → Événements, une fois reçu), puis `sign_up` après la sortie de `feat/succes`. Pas de valeur monétaire.

## Connexion Facebook (en attente)

- [ ] **Vérification d'entreprise Meta** (en tant que particulier, via Meta Business Suite) : obligatoire pour publier l'app en mode Live. L'app est créée et configurée (redirection, URL de confidentialité, icône), en mode Développement.
- [ ] Ensuite : remettre `FACEBOOK_CLIENT_ID` et `FACEBOOK_CLIENT_SECRET` dans les secrets `production` (valeurs dans la console Meta), puis redéployer.

## À vérifier en ligne

- [ ] Bandeau cookies sur mobile (pas encore testé ; demande `GA_ID`).
- [ ] Sur téléphone : les deux boutons sous la bannière (moitié-moitié) et le bouton Partager (feuille de partage native).
- [ ] Aperçu de partage d'un lien sur Discord, X et WhatsApp : accueil et un univers.
- [ ] Jouer une partie complète sur chaque univers sur mobile : jour même, puis un jour passé via l'historique. Vérifier stats, série et partage.

## Identité

- [ ] **Nom Versedle** : vérifier les marques (INPI, EUIPO). À faire vite, le site est déjà en ligne.
- [ ] Logo : la favicon « V » (`src/app/icon.svg`) est en place ; décider si elle sert de logo ou s'il en faut un autre.

## Univers masqués à sortir

Pour en sortir un : compléter les portraits, le retirer de `HIDDEN`, l'annoncer dans `changelog` (`src/lib/pages.ts`).

- [x] **Terre du Milieu** (`middle-earth`) : sortie le 15 décembre 2026. Portraits sombres à remplacer un jour : Gil-galad, Bolg, Yazneg.
- [ ] **Nikke** : 118 portraits sur 214.
- [ ] **Bleach** : à remplacer ou à supprimer.

## Règles du jeu à trancher

- [ ] Les valeurs « Inconnu / Unknown » donnent une case neutre au lieu de verte. Vérifier que c'est voulu partout :
  - Arknights: genre, race, nation;
  - FGO: genre;
  - GFL: nationalité, sortie;
  - PGR: groupe sanguin, taille;
  - Umamusume: dortoir;
  - Wuwa: faction;
  - Nikke, ZZZ, Azur Lane.
- [ ] Colonnes triées (↑↓) avec une valeur hors échelle (texte qui ne commence pas par un chiffre, ex. « - ») : « faux » sans flèche. Vérifier les colonnes Sortie, Patch et Taille.

## Données à relire

### Catégories d'indices
- [ ] Revoir celles de chaque gacha une par une, à partir de la répartition des valeurs (déjà fait pour les univers anime / manga).

### One Piece (`scripts/data/one-piece.mjs`)
- [ ] Haki : 42 persos sur 103 en « Inconnu » (case neutre). Compléter ceux qu'on connaît, ou remplacer la catégorie.
- [ ] Mer d'origine « Inconnue » (vide sur le wiki) : Mihawk, Rayleigh, Yamato, Helmeppo, Koala.
- [ ] Persos sans prime affichés « 0 ฿ » (Marines compris) : afficher plutôt « Aucune » ?
- [ ] Genre de Yamato : Féminin dans les données, alors qu'il se présente comme un homme dans le manga.
- [ ] Espèces : Urouge « Skypiéen », Wyper « Humain » (Shandia), King « Lunarien ».
- [ ] 1re apparition :
  - les anciens persos ont un arc écrit à la main (Marco = Water Seven, alors qu'il apparaît au ch. 234, saga Skypiea) ;
  - les nouveaux sont calculés depuis le chapitre ;
  - harmoniser les deux.
- [ ] Portrait de Kozuki Hiyori : vient de la fiche AniList « Komurasaki ».

### Naruto (`scripts/data/naruto.mjs`)
- [ ] Rangs :
  - Anbu et jônin spécial comptés comme jônin ;
  - « Inconnu » pour Nagato, Konan, Danzo, Killer B, Kushina, Chiyo, Yahiko, Hanzo ;
  - « Aucun » pour Haku, Jugo, Kimimaro, Tayuya, Mifune, Zetsu Noir, Hagoromo, Kaguya.
- [ ] « Kage » retiré des affiliations de Naruto et Kakashi (Hokage seulement dans l'épilogue).
- [ ] Natures reprises de Narutopedia : plusieurs valeurs ont changé (Shino, Ino, Choji, Kankuro, Konan, Sai, Kisame, Obito, Kabuto). 21 persos restent en « Inconnue ».
- [ ] Portraits à contrôler :
  - A, trouvé par la recherche AniList « Raikage » ;
  - Zetsu Noir, fiche « Zetsu » (blanc et noir ensemble).
- [ ] Genre de Zetsu Noir mis à « Masculin » (vide sur le wiki).
- [ ] 1re apparition retirée du jeu, gardée dans les données : à remettre ou non.

### Pokémon
- [ ] Groupes d'œufs : 166 Pokémon « Non découvert » (légendaires, bébés). Voir si la catégorie reste utile.

### Marvel, X-Men et DC (`scripts/fetch-marvel.mjs`, `fetch-dc.mjs`, source superhero-api)
- [ ] Pouvoirs écrits à la main (`scripts/data/comics-powers.mjs`, 1 ou 2 catégories par perso) : faire relire. Les persos absents de la liste sont retirés (19 Marvel trop obscurs, 3 DC).
- [ ] Espèce complétée à la main quand la source la laisse vide (`scripts/data/comics-species.mjs`) : faire relire.
- [ ] Équipes « Aucune » pour un tiers des persos.
- [ ] Pas d'indice « 1re apparition » : l'année manque pour un tiers des persos dans la source.
- [ ] Noms français : seuls les plus connus sont traduits (`FR` dans les scripts).
- [ ] X-Men = mutants + persos dont la 1re équipe citée est mutante : vérifier la liste.

### Star Wars (`scripts/fetch-star-wars.mjs`, `scripts/data/star-wars.mjs`)
- [ ] 96 persos et tous les indices écrits à la main : faire relire (planètes natales, affiliations, 1re apparition).
- [ ] Baylan Skoll et Shin Hati retirés : absents du Databank, donc sans portrait.
- [ ] Les droïdes ont le genre « Aucun ». Anakin et Kylo Ren ont les deux côtés de la Force.

### League of Legends (`scripts/fetch-lol.mjs`)
- [ ] Locke et Zaahen absents : trop récents pour Meraki Analytics. Ils reviendront tout seuls au prochain `data:lol` une fois ajoutés à la source.
- [ ] Genre déduit des pronoms du lore, avec corrections à la main : relire la liste.
- [ ] Espèce écrite à la main (`SPECIES` dans le script, une ou deux valeurs par champion) : faire relire par un joueur.
- [ ] 2e région ajoutée à la main pour 21 champions (`EXTRA_REGIONS`) : compléter avec la liste de loldle.

### Valorant (`scripts/fetch-valorant.mjs`)
- [ ] Genre, pays et année de sortie écrits à la main (`AGENTS`) : chaque nouvel agent fait échouer le script tant qu'il n'y est pas.
- [ ] Pays inconnu pour Omen, KAY/O et Vyse ; Clove est non-binaire.

### Dota 2 (`scripts/fetch-dota2.mjs`)
- [ ] Genre déduit des pronoms de la biographie : relire. « Aucun » pour Puck, Jakiro, Io, Phoenix et Arc Warden. Bex & Bogg (un duo) est classé « Féminin ».
- [ ] Portraits un peu coupés : Lina, Death Prophet.

### Animal Crossing (`scripts/fetch-animal-crossing.mjs`)
- [ ] 4 villageois de la mise à jour 3.0 absents, faute de portrait : Mineru, Tulin, Cece et Viché.
- [ ] Couleur dominante classée à l'œil (`scripts/data/animal-crossing.mjs`) : faire relire, surtout les bicolores et les teintes limites (ambre, turquoise, crème).

### Disney (`scripts/data/disney.mjs`)
- [ ] Couleurs choisies à l'œil sur les portraits (148 persos, 30 films) : faire relire, surtout celles des persos à plusieurs tenues.
- [ ] Portraits du wiki Fandom téléchargés avec des en-têtes de navigateur (`FANDOM_HEADERS` dans `scripts/lib.mjs`) : à refaire si le wiki change de règle.

### Monster Hunter (`scripts/fetch-monster-hunter.mjs`, `scripts/data/monster-hunter.mjs`)
- [ ] Couleurs choisies à l'œil sur les icônes (211 monstres) : faire relire par un joueur.
- [x] Faiblesses et statuts relus pour les 211 monstres (15 décembre 2026), recoupés avec mhw-db pour ceux de World.
- [ ] Faiblesses toutes générations confondues : Teostra garde Dragon (anciens jeux), Barroth, Jyuratodus et Kulve Taroth cumulent celles de leurs états.
- [ ] Araketa et Gundoraja écartés : ni faiblesse ni statut sur le wiki, icône d'attente. À ajouter quand le wiki sera complet.
- [ ] Statuts traduits à la main : « Feu infernal » (Hellfireblight), « Goudron » (Tar), « Fléau sanguin » (Bloodblight)… à aligner sur les termes du jeu.
- [ ] Noms français : Kiranico (Wilds, Rise, World, GU), sinon Mogapedia. Écartés : Apex, Risen, Gardiens, Déviants, collabs.

### Harry Potter (`scripts/data/harry-potter.mjs`)
- [ ] Camp, Occupation et Vivant/Mort écrits à la main (171 personnages) : faire relire par un fan.
- [x] Indice Couleur retiré (15 décembre 2026) : trop de valeurs prises de mémoire. Retirés avec lui, faute de les départager : Ronan, Piers Polkiss, Angelina Johnson.
- [ ] Sang « Inconnu » quand le wiki hésite (« Pure-blood or half-blood ») : Luna, Cho, Rita Skeeter…
- [ ] Portraits dessinés alors que le perso est dans les films : Emmeline Vance, Walburga, Errol, Norbert. Chercher une image de film.
- [ ] Lavande Brown morte et Rafleur mort : choix du wiki (champ « died »), le livre reste flou.
- [ ] Écartés : Alicia Spinnet (jumelle de Katie Bell), fondateurs de Poudlard, Kendra Dumbledore, Florian Fortarôme, et les 22 persos absents des films (Theodore Nott, Charlie Weasley, Peeves, Regulus Black, les Gaunt, Ludo Verpey…).

### Guilty Gear (`scripts/data/guilty-gear.mjs`)
- [ ] Persos absents, faute de portrait : Justice, Kliff, Zappa, Order-Sol, Izuna, Dr. Paradigm, Chimaki, Fanny, Delilah.
- [ ] À faire relire par un joueur : affiliations (anciennes comprises), premier jeu jouable (A.B.A = Isuka, Raven = Xrd) et traductions françaises.
- [ ] Taille inconnue : Aria, Vernon, Nerville Hammer, Lucy. Origine inconnue pour 11 persos.

### Overwatch (`scripts/fetch-overwatch.mjs`)
- [ ] Traductions françaises des sous-rôles faites à la main : reprendre celles du jeu.
- [ ] Origine écrite à la main (`ORIGIN`) : inconnue pour Doctrine et Jetpack Cat, Lune pour Winston et Wrecking Ball.
- [ ] Pas d'année de sortie : l'API n'en donne pas.

### Univers récents : à faire confirmer par des connaisseurs
Catégories et valeurs posées sans relecture. Pour chacun, valider les catégories, puis relire `scripts/data/<slug>.mjs` ligne par ligne.

- [ ] **Dragon Ball** (`dragon-ball.mjs`)
  - **Formes :** une entrée par forme. GT inclus (SSJ4 de Goku et Vegeta, Baby, Dr Myuu, Super C-17, Omega Shenron).
  - **Stade :** rang de la forme chez ce perso dans l'ordre de l'histoire. Il est donc comparé d'un perso à l'autre sans vraie équivalence.
  - **Point de départ :** le jeu commence à Z, l'âge et la 1re apparition sont comptés à partir de là.
    - Goku est adulte ; « Son Goku (Enfant) » correspond au début de GT, au stade 1.
    - Les persos vus seulement dans Dragon Ball sont retirés.
    - À vérifier : Gyumao et Lunch à la saga Saiyan.
  - **Âges à valider :** Zeno = enfant, Boo gros = inconnu.
  - **Arcs :** rangés dans l'ordre de sortie (GT avant Super).
  - **Races :** plusieurs « Inconnue ».
  - **Affiliations :** certaines ont été inventées pour regrouper des persos.
- [ ] **JoJo** (`jojo.mjs`)
  - Taille abandonnée.
  - Nationalités écrites de mémoire, plusieurs « Inconnue ».
  - Type de Stand ramené à 4 valeurs.
  - Camp de Fugo, Joshu, Wekapipo, Hot Pants et Mountain Tim à confirmer.
  - Partie 9 absente.
- [ ] **My Hero Academia** (`my-hero-academia.mjs`)
  - Type d'Alter écrit de mémoire.
  - Affiliation « Agence de héros » peu discriminante.
  - Bornes des arcs approximatives.
  - Taille « Inconnue » pour Nana Shimura, Magne, Dr. Garaki et Re-Destro.
- [ ] **Fairy Tail** (`fairy-tail.mjs`)
  - Rang S : seulement 5 « Oui », catégorie à garder ou non.
  - Familles de magie regroupées à la main.
  - Arcs de 1re apparition donnés de mémoire.

### Collabs (`scripts/data/collabs.mjs`, `fetch-summonerswar.mjs`)
- [ ] Listes écrites de mémoire : à faire relire. Arknights (Rainbow Six, Dungeon Meshi, Monster Hunter), Genshin (Aloy), HSR (Fate), HI3 (Evangelion, Genshin, Star Rail), WuWa (Cyberpunk: Edgerunners).
- [ ] Summoners War : Ken (Street Fighter) et Altaïr (Assassin's Creed) absents de SWARFARM ? Une nouvelle collab = l'ajouter à `COLLABS`.

## Portraits

- [ ] **Dragon Ball, une image par forme :**
  - Les 47 fichiers sont choisis (`IMAGES` dans `dragon-ball.mjs`), mais le wiki répond 403 aux téléchargements par script.
  - En attendant, les portraits viennent d'AniList : Trunks et Trunks du futur ont le même, toutes les formes d'un perso aussi.
  - Kami, Shu et Super C-17 n'ont pas de portrait.
- [ ] **Punishing: Gray Raven :** 1 sur 86, BLACK★ROCK SHOOTER.

### Illustrations manquantes des univers envisagés

Relevé du 13 décembre 2026 : rosters des wikis Fandom comparés par nom aux portraits d'AniList, images non contrôlées à l'œil.
Depuis le 15 décembre, les images des wikis Fandom eux-mêmes sont téléchargeables : les manques ci-dessous peuvent venir de là.

- [ ] **Apex Legends**, univers abandonné pour l'instant, 24 portraits trouvés sur 28. Il manque Rampart, Seer, Newcastle et Vantage.
  - Images : vignettes des guides de cosplay d'EA (https://www.ea.com/games/apex-legends/community-resources).
  - Avant de le reprendre : lire la politique de contenu d'EA (https://help.ea.com/en/articles/security-and-rules/ea-content-policy/), qui autorise les sites de fans mais interdit les « fan games ».
- [ ] **Tekken**, 34 portraits trouvés. Il manque :
  - combattants (38) : Armor King, Armor King II, Azucena, Bryan Fury, Christie Monteiro, Claudio Serafino, Devil Jin, Eddy Gordo, Eliza, Fahkumram, Forest Law, Gigas, Jack, Jinpachi Mishima, Josie Rizal, Katarina Alves, King (le premier), Kuma (le premier), Kunimitsu, Kunimitsu II, Lars Alexandersson, Lidia Sobieska, Lucky Chloe, Master Raven, Miary Zo, Miguel Caballero Rojo, Prototype Jack, Raven, Reina, Robert Richards (Bob), Roger, Roger Jr., Sergei Dragunov, Shaheen, Tiger Jackson, True Ogre, Victor Chevalier, Zafina ;
  - formes, boss et persos secondaires (11) : Alex, Angel, Angel Jin, Azazel, Combot, Crow, Devil Kazumi, Devil Kazuya, Gon, Miharu Hirano, Violet ;
  - invités (6) : Akuma, Clive Rosfield, Geese Howard, Negan, Noctis, Yujiro Hanma.
- [ ] **Street Fighter**, 31 portraits trouvés. Il manque :
  - combattants (54) : A.K.I., Abel, Abigail, Akira, Alex, Arjun, Cody, Decapre, Eagle, Ed, El Fuerte, Elena, F.A.N.G, Falke, G, Gen, Gill, Guy, Hakan, Hugo, Ibuki, Ingrid, Jamie, JP, Juli, Juni, Kimberly, Kolin, Laura, Lily, Lucia, Luke, Maki, Makoto, Manon, Marisa, Menat, Necalli, Necro, Oro, Q, R. Mika, Rashid, Remy, Rolento, Rufus, Sean, Sodom, T. Hawk, Twelve, Urien, Yang, Yun, Zeku ;
  - formes alternatives (5) : Evil Ryu, Kage, Oni, Shin Akuma, Violent Ken ;
  - persos du premier jeu (5) : Geki, Joe, Lee, Mike, Retsu.
- [ ] **SoulCalibur**, 3 portraits trouvés (Kilik, Maxi, Xianghua). Il manque :
  - persos principaux (17) : Amy, Astaroth, Cervantes, Inferno, Ivy, Mitsurugi, Nightmare, Raphael, Seong Mi-na, Siegfried, Sophitia, Taki, Talim, Tira, Voldo, Yoshimitsu, Zasalamel ;
  - les persos d'un seul ou de quelques épisodes et les invités : roster à établir.
