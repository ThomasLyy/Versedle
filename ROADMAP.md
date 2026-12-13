# Feuille de route

Où va le projet. Les tâches concrètes du moment sont dans `TODO.md`. Rien ici n'est daté : l'ordre donne la priorité.

## 1. Lancement

- Fait : domaine, mise en ligne, SEO technique.
- Marque et logo, Search Console, activation de Google Analytics.
- Relecture des univers récents par des connaisseurs.
- Portraits manquants, pour sortir Nikke et Terre du Milieu, encore masqués.

## 2. Nouveaux modes de jeu

Chaque univers garde son mode classique (les indices). Les autres modes s'ajoutent à côté, chacun avec sa propre énigme du jour :

- **Portrait :** une image pixelisée qui se précise à chaque essai. Mode validé, c'est le prochain à faire.
- **Silhouette :** l'ombre du personnage.
- **Citation :** une réplique, et il faut trouver qui l'a dite.
- **Émojis :** le personnage résumé en quelques émojis.
- **Mode infini :** des énigmes au hasard, hors calendrier, pour s'entraîner.

## 3. Nouvelles catégories d'univers

Le filtre de l'accueil accepte de nouvelles catégories sans toucher à la page (`categories` dans `src/lib/game.ts`).

- **Films et séries :** MCU (Marvel au cinéma), Le Seigneur des anneaux, Game of Thrones. Harry Potter écarté : pas de source de portraits assez complète.
- **Jeux vidéo :** Dota 2 et Animal Crossing (les prochains), Zelda, Final Fantasy, Smash Bros, Tekken, Street Fighter, SoulCalibur. Pour ces trois jeux de combat, fiches disponibles sur les wikis Fandom, mais pas encore de source d'images autorisée.
- **Méchants (titre à trouver) :** tueurs et monstres de fiction, toutes œuvres confondues (Freddy Krueger, Ghostface, Hannibal Lecter…).
- **Anime / Manga :** One Punch Man, Demon Slayer, Jujutsu Kaisen, Hunter × Hunter, Attack on Titan, Bleach (à refaire).
- **Comics, dessins animés :** Avatar, Disney.

Pour chaque univers, il faut trouver une source de données fiable et choisir des indices qui permettent de raisonner (CONTRIBUTING.md).

## 4. Communauté

**Partage plus riche :**
- grille d'émojis façon Wordle ;
- image générée.

**Comptes optionnels :**
- pour synchroniser sa progression entre appareils ;
- l'usage sans compte reste la règle.

**Classements :**
- quotidiens et par univers ;
- seulement avec les comptes.

**Autres langues :** espagnol, portugais, allemand. Les textes sont centralisés dans `src/lib/i18n.ts` et `src/lib/pages.ts`.

**Univers proposés par la communauté :** soumission via un ticket GitHub, avec un modèle à remplir.

## 5. Qualité

- **Tests de bout en bout :** une partie complète, l'archive, le partage.
- **Accessibilité :** clavier, lecteur d'écran, contrastes. Un audit complet est à faire.
- **Données :** un contrôle automatique de cohérence des fiches à chaque `data:*`. Par exemple, signaler les valeurs isolées et les portraits manquants.
