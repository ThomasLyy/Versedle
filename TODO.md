# À faire

Liste de travail à court terme. Cocher ou supprimer une ligne une fois traitée. La vision à plus long terme est dans `ROADMAP.md`.

## Où on en est (17 décembre 2026)

- Le site est en ligne sur `https://versedle.net` (Scaleway, déployé à chaque merge sur `main`).
- SEO en production : sitemap, robots, hreflang, images de partage (sans nombre d'univers), données structurées. Google Analytics et Search Console actifs depuis le 16 décembre.
- Sortis le 16 décembre : succès, comptes, classement du jour, versus, page Soutenir (Ko-fi), encart Nouveautés.
- Vérifié sur mobile par le propriétaire le 17 décembre : tout est bon (bandeau cookies, boutons sous la bannière, partage, parties).
- Univers masqué (`HIDDEN` dans `src/games/index.ts`) : Nikke. Bleach supprimé le 17 décembre.
- Les images des wikis Fandom se téléchargent (`FANDOM_HEADERS` dans `scripts/lib.mjs`, autorisé par le propriétaire).

Pour reprendre : « Univers demandés » (Tekken, Street Fighter, SoulCalibur, puis Final Fantasy et Smash Bros), puis « Débloqués par les images Fandom ».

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

Fait le 16 décembre : Search Console, propriété GA4, dimensions personnalisées, secret `GA_ID`, mise en ligne, mesures des comptes, du versus et des succès.

À vérifier plus tard (décidé le 17 décembre) :
- [ ] **Événements de jeu absents du « Temps réel »** : `page_view` arrive, mais pas `puzzle_start` ni `puzzle_win`. À trancher avec F12 → Réseau → filtre `collect` : requête avec `en=puzzle_start` ou pas (bloqueur, protection anti-pistage).
- [ ] **Refus :** cliquer Refuser, jouer, vérifier qu'aucune requête ne part vers `google-analytics.com`.
- [ ] **Événements clés :** marquer `puzzle_win` et `sign_up` (Admin → Événements, une fois reçus). Pas de valeur monétaire.

## Connexion Facebook (de côté)

Mise de côté le 17 décembre : Google et Discord suffisent peut-être. Si on la reprend :
- [ ] **Vérification d'entreprise Meta** (en tant que particulier, via Meta Business Suite) : obligatoire pour publier l'app en mode Live. L'app est créée et configurée, en mode Développement.
- [ ] Ensuite : remettre `FACEBOOK_CLIENT_ID` et `FACEBOOK_CLIENT_SECRET` dans les secrets `production`, puis redéployer.

## À vérifier en ligne

- [ ] Les retours des joueurs (page Avis) : aucun pour l'instant.

## Identité

- [x] **Nom Versedle** : aucune marque « Versedle » dans TMview le 17 décembre (INPI, EUIPO, OMPI et la plupart des offices nationaux), ni en recherche exacte ni approchée. Les plus proches : VERSIDLE (USPTO, classe 42, 2022), VERSELE (aliments pour animaux), VERSEDGE (expirée). Repérage, pas un avis juridique. Le suffixe « -dle » vient de Wordle (marque du New York Times) : à garder en tête si on dépose.
- Dépôt de marque : abandonné (17 décembre), trop cher pour l'instant.
- [ ] Logo : la favicon « V » (`src/app/icon.svg`) est en place ; décider si elle sert de logo ou s'il en faut un autre.

## Univers masqués à sortir

Pour en sortir un : compléter les portraits, le retirer de `HIDDEN`, l'annoncer dans `changelog` (`src/lib/pages.ts`).

- [ ] **Nikke** : 118 portraits sur 214.
- Terre du Milieu sortie le 15 décembre (portraits sombres à remplacer un jour : Gil-galad, Bolg, Yazneg). Bleach supprimé le 17 décembre.

## Règles du jeu à trancher

- [x] « Inconnu » des deux côtés (l'essai et la réponse) : case verte depuis le 17 décembre. Inconnu d'un seul côté : case neutre, comme avant.
- [x] Colonnes triées (↑↓) : le build refuse désormais une valeur hors échelle (texte qui ne commence pas par un chiffre), sauf exceptions listées dans `OFF_SCALE_OK` (`scripts/schedule.mjs`). Seule exception : le rang Naruto.
- [x] Naruto : « Aucun » devient « 0 · Aucun », classé sous Genin (17 décembre). « Nukenin » reste hors échelle.

## Données à relire

### Catégories d'indices
Répartition des valeurs des gachas (17 décembre). Retirées du jeu car elles n'aidaient presque jamais : Collab (Genshin, HSR, WuWa, Arknights, HI3 ; gardée pour Summoners War), HI3 Augment, Summoners War 2e éveil, Azur Lane Rétrofit, GFL Neural Upgrade. Les scripts `data:*` produisent encore ces valeurs, sans effet.
- [ ] **Azur Lane et GFL : ajouter un ou deux indices.** Trop de persos ont les mêmes indices qu'un autre (jumeaux, jamais tirés comme réponse) : 471 sur 895 pour Azur Lane, 106 sur 460 pour GFL. Chercher dans les sources des champs qui les départagent (classe de coque, faction, date de sortie, rareté…).
- [ ] Umamusume : rareté « 3 » pour 84 % des persos, à garder ou non.
- [ ] Revoir celles de chaque gacha une par une, à partir de la répartition des valeurs (déjà fait pour les univers anime / manga).

### One Piece (`scripts/data/one-piece.mjs`)

Relu sur le wiki One Piece le 17 décembre (`scripts/review-one-piece.mjs`) : mers, tailles, primes et types de fruit concordent. 27 Haki corrigés d'après la section Haki du wiki, Marco apparaît à Skypiea (ch. 234).
- [ ] Haki : 16 persos restent « Inconnu », faute de section Haki sur le wiki (Dragon, Corazon, Ivankov, Moria, Reiju, Carrot…).
- 1re apparition = première vraie apparition, sans caméo ni silhouette (décidé le 17 décembre) : Rayleigh, Garp et Barbe Blanche gardent leur arc.
- Mer d'origine « Inconnue » : Mihawk, Rayleigh, Yamato, Helmeppo, Koala. Le wiki ne la donne pas non plus.
- [x] Persos sans prime affichés « Aucune » (option `zero` de l'indice, la valeur reste 0 pour les flèches).
- [x] Yamato classé Homme (17 décembre).
- [ ] Espèces : Urouge « Skypiéen », Wyper « Humain » (Shandia), King « Lunarien ».
- Portrait de Kozuki Hiyori : fiche AniList « Komurasaki », c'est bien elle (son nom de courtisane).

### Naruto (`scripts/data/naruto.mjs`)

Rangs relus sur Narutopedia le 17 décembre : tous concordent (Anbu et jônin spécial comptés comme jônin). Les « Inconnu », « Aucun » et « Nukenin » n'ont pas de rang sur le wiki.
- [ ] Natures : Narutopedia mélange manga, anime et jeux, la comparaison automatique ne tient pas. 21 persos restent en « Inconnue ».
- [ ] « Kage » retiré des affiliations de Naruto et Kakashi (Hokage seulement dans l'épilogue).
- [ ] Portraits à contrôler : A (recherche AniList « Raikage ») ; Zetsu Noir (fiche « Zetsu », blanc et noir ensemble).
- [ ] Genre de Zetsu Noir mis à « Masculin » (vide sur le wiki).
- [ ] 1re apparition retirée du jeu, gardée dans les données : à remettre ou non.

### Pokémon
- [ ] Groupes d'œufs : 166 Pokémon « Non découvert » (légendaires, bébés). Voir si la catégorie reste utile.

### Marvel, X-Men et DC (`scripts/fetch-marvel.mjs`, `fetch-dc.mjs`, source superhero-api)

Espèces écrites à la main relues le 17 décembre : rien de faux repéré. Pouvoirs : catégories choisies par nous, pas de source pour les comparer.
- [ ] Pouvoirs écrits à la main (`scripts/data/comics-powers.mjs`, 1 ou 2 catégories par perso) : faire relire. Les persos absents de la liste sont retirés (19 Marvel trop obscurs, 3 DC).
- [ ] Espèce complétée à la main quand la source la laisse vide (`scripts/data/comics-species.mjs`) : faire relire.
- [ ] Équipes « Aucune » pour un tiers des persos.
- [ ] Pas d'indice « 1re apparition » : l'année manque pour un tiers des persos dans la source.
- [ ] Noms français : seuls les plus connus sont traduits (`FR` dans les scripts).
- [ ] X-Men = mutants + persos dont la 1re équipe citée est mutante : vérifier la liste.

### Star Wars (`scripts/fetch-star-wars.mjs`, `scripts/data/star-wars.mjs`)

Planète natale, espèce et genre relus sur Wookieepedia le 17 décembre : Ventress Zabrak, Morgan Elsbeth Humaine, Thrawn de Rentor, Satine de Kalevala, Greef Karga de Nevarro, Luthen de Fondor, Dedra Meero de Coruscant. Restent « Inconnue » faute de source : planète de Finn, Grogu, Moff Gideon, IG-11, Reva, Fennec Shand (« Bordure médiane » seulement) ; espèce de Snoke et Maz Kanata.
- [ ] 96 persos et tous les indices écrits à la main : faire relire (planètes natales, affiliations, 1re apparition).
- [ ] Baylan Skoll et Shin Hati retirés : absents du Databank, donc sans portrait.
- [ ] Les droïdes ont le genre « Aucun ». Anakin et Kylo Ren ont les deux côtés de la Force.

### League of Legends (`scripts/fetch-lol.mjs`)

Espèces relues sur le wiki LoL (Fandom) le 17 décembre : Amumu devient Yordle et mort-vivant. Kayle et Morgana : Humaines et Célestes (17 décembre). À trancher : Jax (espèce inconnue selon le wiki), Cassiopeia et Ivern (Humains altérés), Shaco (inconnu).
- [ ] Locke et Zaahen absents : trop récents pour Meraki Analytics. Ils reviendront tout seuls au prochain `data:lol` une fois ajoutés à la source.
- [ ] Genre déduit des pronoms du lore, avec corrections à la main : relire la liste.
- [ ] Espèce écrite à la main (`SPECIES` dans le script, une ou deux valeurs par champion) : faire relire par un joueur.
- [ ] 2e région ajoutée à la main pour 21 champions (`EXTRA_REGIONS`) : compléter avec la liste de loldle.

### Valorant (`scripts/fetch-valorant.mjs`)

Pays : présentation officielle de chaque agent, rien à comparer sur le wiki (17 décembre).
- [ ] Genre, pays et année de sortie écrits à la main (`AGENTS`) : chaque nouvel agent fait échouer le script tant qu'il n'y est pas.
- [ ] Pays inconnu pour Omen, KAY/O et Vyse ; Clove est non-binaire.

### Dota 2 (`scripts/fetch-dota2.mjs`)
- Genre déduit des pronoms de la biographie : gardé tel quel (17 décembre), les joueurs signaleront les erreurs. « Aucun » pour Puck, Jakiro, Io, Phoenix et Arc Warden. Bex & Bogg (un duo) est classé « Féminin ».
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

Vivant/Mort relu sur le wiki le 17 décembre : tout concorde (Kreattur et Croyance meurent peut-être après l'œuvre, gardés Vivants). Les allégeances du wiki listent tous les camps passés, la comparaison automatique des camps ne tient pas. Cas à trancher à la main : Luna et Lee Jordan (Ordre du Phénix ?), Pansy Parkinson (Mangemorts ?), Pius Thicknesse et Mafalda Hopkrik (régime de Voldemort ?).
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

Origines relues sur les fiches officielles (OverFast) le 17 décembre : tout concorde. Domina : Inde (décidé le 17 décembre).
- [ ] Traductions françaises des sous-rôles faites à la main : reprendre celles du jeu.
- [ ] Origine écrite à la main (`ORIGIN`) : inconnue pour Doctrine et Jetpack Cat, Lune pour Winston et Wrecking Ball.
- [ ] Pas d'année de sortie : l'API n'en donne pas.

### Univers récents : à faire confirmer par des connaisseurs
Catégories et valeurs posées sans relecture. Pour chacun, valider les catégories, puis relire `scripts/data/<slug>.mjs` ligne par ligne.

- [ ] **Dragon Ball** (`dragon-ball.mjs`)
  - Races relues sur le wiki Dragon Ball le 17 décembre : tout concorde (Kaïo = « Glind » sur le wiki, « Inconnue » = race sans nom comme celle de Zabon ou Beerus). Pilaf passe en Terrien.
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
  - Nationalités relues sur jojowiki.com le 17 décembre : les D'Arby, Hot Pants et Ringo sont américains. À trancher : Straizo (tibétain selon le wiki), Lisa Lisa (inconnue selon le wiki), Holy Kujo (américano-japonaise).
  - Taille abandonnée.
  - Nationalités écrites de mémoire, plusieurs « Inconnue ».
  - Type de Stand ramené à 4 valeurs.
  - Camp de Fugo, Joshu, Wekapipo, Hot Pants et Mountain Tim à confirmer.
  - Partie 9 absente.
- [ ] **My Hero Academia** (`my-hero-academia.mjs`)
  - Statut (rôle) et affiliation relus sur le wiki le 17 décembre : tout concorde.
  - Type d'Alter écrit de mémoire.
  - Affiliation « Agence de héros » peu discriminante.
  - Bornes des arcs approximatives.
  - Taille « Inconnue » pour Nana Shimura, Magne, Dr. Garaki et Re-Destro.
- [ ] **Fairy Tail** (`fairy-tail.mjs`)
  - Races et guildes relues sur le wiki Fairy Tail le 17 décembre : tout concorde.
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
