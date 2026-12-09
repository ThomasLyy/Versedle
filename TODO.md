# À faire

Liste de travail à court terme. Cocher ou supprimer une ligne une fois traitée. La vision à plus long terme est dans `ROADMAP.md`.

## Identité

- [ ] **Choisir le nom définitif** : Whodle ou Versedle (« Characterdle » est déjà pris par un autre jeu). Avant de trancher, vérifier :
  - le nom de domaine (.com, .gg, .app) ;
  - les marques (INPI, EUIPO) ;
  - l'absence d'homonyme dans Google.

  Ensuite :
  - changer `SITE` dans `src/lib/site.ts`, `name` dans `package.json` et le titre du README ;
  - renommer le dépôt GitHub (les anciennes URL redirigent).
- [ ] Logo et favicon (l'icône actuelle est la favicon par défaut de Next.js). Image de partage (Open Graph) par univers.
- [ ] Licence : choisir celle du code (MIT ?) et ajouter `LICENSE`. Les conditions d'utilisation y renvoient déjà. Les images restent aux ayants droit.

## Avant la mise en ligne

- [ ] Date de la 1re énigme : `START = "2026-12-01"` dans `scripts/schedule.mjs`, l'historique remonte jusque-là. Pour la changer, supprimer les `src/games/*/schedule.json` puis lancer `npm run schedule`. Possible seulement tant que le site n'est pas en ligne : ensuite, les jours passés sont figés.
- [ ] Hébergement et domaine (Vercel ou autre). Mettre à jour la page Confidentialité si l'hébergeur ajoute de la mesure d'audience.
- [ ] SEO :
  - `metadataBase`, `sitemap.xml`, `robots.txt` ;
  - `alternates` hreflang fr/en et URL canoniques ;
  - données structurées (JSON-LD `WebSite`) ;
  - titres des pages univers orientés recherche (« Naruto : devine le personnage du jour »).
- [ ] Jouer une partie complète sur chaque univers sur mobile : jour même, puis un jour passé via l'historique. Vérifier stats, série et partage.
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
- [ ] Genre de Yamato : Femme dans les données, alors qu'il se présente comme un homme dans le manga.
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
- [ ] Genre de Zetsu Noir mis à « Homme » (vide sur le wiki).
- [ ] 1re apparition retirée du jeu, gardée dans les données : à remettre ou non.

### Pokémon
- [ ] Groupes d'œufs : 166 Pokémon « Non découvert » (légendaires, bébés). Voir si la catégorie reste utile.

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
  - **Dokkan :** il reste masqué ; le supprimer si cet univers le remplace.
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

## Portraits

- [ ] **Dragon Ball, une image par forme :**
  - Les 47 fichiers sont choisis (`IMAGES` dans `dragon-ball.mjs`), mais le wiki répond 403 aux téléchargements par script.
  - En attendant, les portraits viennent d'AniList : Trunks et Trunks du futur ont le même, toutes les formes d'un perso aussi.
  - Kami, Shu et Super C-17 n'ont pas de portrait.
- [ ] Univers masqués (`HIDDEN`) : il manque des portraits à Nikke (118/214), FFBE (847/1012), Raid (674/679) et Dokkan. Bleach est à remplacer ou à supprimer.
