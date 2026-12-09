# Design system Versedle

La charte (pourquoi, ton, logo) est dans [brand-guidelines.md](brand-guidelines.md). Ce fichier dit **avec quoi** construire une page. Tout vit dans `src/app/globals.css` (tokens et utilitaires Tailwind v4) et `src/components/ui.tsx` (composants).

Règle : une page n'invente pas de style. Si un besoin revient deux fois, il entre ici.

## Tokens

Trois niveaux, du brut à l'usage :

| Niveau | Où | Exemples |
| --- | --- | --- |
| Brut | valeurs dans `@theme` | `#0d0d12`, `#ffd400`, Big Shoulders, Barlow |
| Sens | noms dans `@theme` | `ink`, `surface`, `surface-2`, `line`, `text`, `muted`, `brand`, `correct`, `partial`, `wrong` |
| Contexte | variable posée par la page | `--accent` = couleur de l'univers (`style={{ "--accent": game.accent }}`), lue par `text-accent`, `bg-accent`, `border-accent` |

On n'écrit jamais une couleur en dur dans un composant, sauf la couleur d'un univers venue des données.

## Typographie

| Rôle | Classe | Usage |
| --- | --- | --- |
| Titre de page | `headline text-6xl sm:text-7xl` | via `PageHeader` |
| Titre de section | `headline text-5xl` (accueil), `headline text-3xl` (pages d'info) | |
| Chiffres | `headline tabular-nums` | compte à rebours, stats, compteurs |
| Libellé | `label` | nav, surtitres, boutons, liens secondaires, en-têtes de tableau |
| Texte | `text-lg text-muted` (intro), défaut (corps) | une phrase d'intro au plus par page |

Deux familles seulement : Big Shoulders (titres, chiffres) et Barlow (tout le reste). Pas de troisième police, pas d'autre style de capitales que `label`.

## Composants

| Composant | Code | États |
| --- | --- | --- |
| Bouton | `btn` + `btn-brand` (site), `btn-accent` (univers) ou `btn-ghost` (secondaire) | survol et focus : fond `text`, texte `ink` ; appui : `scale .97` |
| Puce de choix | `chip` sur un `button[aria-pressed]` ou un `label` contenant un radio | choisie : fond `brand` ; focus : anneau intérieur `text` |
| En-tête de page | `<PageHeader eyebrow? title text? bar?>` | `bar` : tranche `accent` pour les pages d'un univers |
| Lien retour | `<BackLink href>` | une flèche, en haut de page |
| Panneau d'univers | `cut` + `bg-surface` + `shadow-[inset_0.9rem_0_0_var(--accent)]` | survol et focus : `bg-surface-2`, anneau `brand` au clavier |
| Ligne (archive, collection) | `border-l-4` + `bg-surface` | trouvée : bordure `accent` |
| Case de verdict | `bg-correct` / `bg-partial` / `bg-wrong`, texte blanc | apparition : `.reveal` |

## Formes et espaces

- Angles droits partout. Les coupes en biais (`cut`, `cut-sm`) sont réservées aux boutons, puces et panneaux cliquables.
- Conteneur : `max-w-6xl px-5` (pages de jeu et listes), `max-w-3xl` (texte long). Écart entre sections de l'accueil : `gap-24`.
- Cible tactile : 44 px minimum (`min-h-11`, boutons 48 px).

## Accessibilité

- Contraste : `muted` sur `ink` ≥ 4.5:1 ; texte blanc sur les verdicts ≥ 4.5:1 ; texte `ink` sur `brand` et sur les accents.
- Le clip-path masque `outline` : les éléments coupés ont leur propre focus visible (changement de fond ou anneau intérieur).
- Les cases « ? » de la collection sont masquées aux lecteurs d'écran : le compteur dit combien il en manque.
