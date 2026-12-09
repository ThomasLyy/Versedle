# Charte Versedle

Les tokens et composants sont détaillés dans [design-system.md](design-system.md).

L'idée : **un écran de sélection de personnage** de jeu de combat ou de gacha. Le site doit ressembler à un jeu, pas à une app SaaS.

## Logo

- Mot-symbole `VERSE` + `DLE` en jaune, en Big Shoulders 900 italique capitales. Le nom est découpé comme il est construit : *verse* (univers) + *-dle*.
- Icône (`src/app/icon.svg`) : parallélogramme jaune et V noir sur fond encre.
- Pas de dégradé, d'ombre ni de contour sur le logo.

## Couleurs

| Rôle | Token | Valeur |
| --- | --- | --- |
| Fond (encre) | `ink` | `#0d0d12`, rayé en biais à 115° |
| Panneau | `surface` / `surface-2` | `#18181f` / `#23232c` |
| Texte | `text` / `muted` | `#f2f0ea` / `#a3a097` |
| Marque | `brand` | `#ffd400`, toujours avec du texte noir |
| Univers | `accent` | la couleur du jeu (`GameDef.accent`), posée par la page |
| Verdicts | `correct` / `partial` / `wrong` | `#23845a` / `#a8640f` / `#7d2b37`, contraste ≥ 4.5:1 avec du blanc |

- Le jaune est la couleur **du site** : nav active, boutons principaux, sélection.
- L'accent est la couleur **d'un univers** : tranche des panneaux, boutons de jeu, barres de collection. Un seul accent par page.

## Typographie

- **Titres** : Big Shoulders 900 italique en capitales (`headline`), interligne 0.9. Courts et percutants.
- **Texte** : Barlow 400 à 700. Libellés et liens en 700 capitales avec un léger espacement (`uppercase tracking-wide`).
- Les chiffres (compte à rebours, stats, compteurs de collection) sont en `headline tabular-nums`.

## Formes

- Angles droits : pas de `rounded`.
- Boutons et puces coupés en biais (`cut`, `cut-sm` : clip-path, le texte reste droit).
- Panneaux : tranche de couleur à gauche (`shadow-[inset_0.9rem_0_0_var(--accent)]` ou `border-l-4`).
- Le focus clavier des éléments coupés se fait par un anneau intérieur (`ring-inset`), car le clip-path masque l'`outline`.
- À éviter : texte en dégradé, halos lumineux, cartes à coins arrondis, icônes rondes « → », cartes numérotées 1-2-3, encart CTA final.

## Mouvement

- Cases d'essai : glissement en biais, une par une (`.reveal`).
- Victoire : le panneau entre comme un « K.O. » (`.pop`).
- Rien d'autre ne bouge au chargement. `prefers-reduced-motion` coupe tout.

## Ton

- Tutoiement, phrases courtes, vocabulaire de jeu : *round*, *P1*, *essai*, *collection*.
- Le slogan : « Un perso. Un jour. Trouve-le. » / « One character. One day. Find them. »
- Pas de superlatifs ni d'emojis dans l'interface (sauf la grille de partage).

## Collection

- Chaque perso trouvé, énigmes précédentes comprises, rejoint la collection de son univers. Elle est calculée à partir des parties enregistrées : pas de stockage en plus.
- Les persos pas encore trouvés sont des cases « ? » sans nom.
