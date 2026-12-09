# Contribuer

Merci de ton aide ! Tickets et pull requests sont les bienvenus, en français ou en anglais.

## Signaler une erreur ou proposer une idée

Ouvre un ticket et précise :
- l'univers ;
- le personnage ou la date de l'énigme ;
- la valeur attendue, avec une source si possible (wiki, fiche officielle).

## Préparer son environnement

Il faut Node 22.18 ou plus récent.

```bash
npm install
npm run dev
```

Avant d'ouvrir une pull request :

```bash
npm run lint && npm test && npm run build
```

## Ajouter un univers

1. **Choisir les indices.** Prévoir 5 à 8 colonnes qui permettent de raisonner :
   - Chaque colonne doit couper la liste en groupes de taille raisonnable. Une colonne où presque tout le monde a la même valeur n'aide pas.
   - Les colonnes ordonnées (taille, date, rang, 1re apparition) affichent ↑/↓ : leurs valeurs doivent être des nombres, ou des chaînes qui commencent par un nombre (« 3 · Saga Cell »).
   - Écrire « Inconnu » quand on ne sait pas : la case reste neutre au lieu de donner un faux indice.
2. **Récupérer les données.** Deux possibilités :
   - Une source publique (API, dépôt de données) : écrire `scripts/fetch-<slug>.mjs` sur le modèle des scripts existants, avec les outils de `scripts/lib.mjs`.
   - Pas de source exploitable : écrire `scripts/data/<slug>.mjs`, un personnage par ligne, avec les valeurs en français, une table `EN` et les alias AniList si besoin. `scripts/fetch-curated.mjs <slug>` récupère alors les portraits.
3. **Ajouter le script** `data:<slug>` dans `package.json`, puis le lancer. Il écrit :
   - `src/games/<slug>/characters.json` ;
   - les portraits dans `public/characters/<slug>/` ;
   - le calendrier `src/games/<slug>/schedule.json`.
4. **Déclarer l'univers** dans `src/games/index.ts` : slug, titre, catégories, couleur d'accent (claire : le texte posé dessus est foncé), 5 persos vedettes, description fr/en et indices.
5. **Mettre à jour les crédits.** Ajouter les ayants droit et la source :
   - dans le pied de page, `footer` dans `src/lib/i18n.ts` ;
   - sur la page À propos, dans `src/lib/pages.ts`.
6. **Annoncer l'univers** sur la page Nouveautés : une entrée dans `changelog`, dans `src/lib/pages.ts`.

L'accueil, le filtre par catégorie et les pages de jeu s'adaptent seuls.

## Règles du calendrier

- Les réponses sont tirées d'avance, et chaque personnage passe une fois par cycle.
- **Ne jamais modifier les jours passés d'un `schedule.json`.** Les scripts ne font que prolonger le calendrier.
- Retirer un personnage qui figure dans le calendrier fait échouer le build tant qu'on n'a pas relancé `npm run schedule`. Ce dernier le remplace sur place, sans décaler les jours suivants.

## Style

- **Commits :** messages courts à l'impératif (`feat:`, `fix:`, `data:`, `docs:`, `chore:`).
- **Pull requests :** une par sujet.
- **Code :** TypeScript strict, Tailwind, composants serveur par défaut. Commenter le pourquoi, pas le quoi.
