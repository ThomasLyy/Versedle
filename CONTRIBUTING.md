# Contribuer

Merci de ton aide ! Tickets et pull requests sont les bienvenus, en français ou en anglais.

## Signaler une erreur ou proposer une idée

Le formulaire « Signaler ou proposer » du site (`/feedback`) prépare le ticket pour toi. Sinon, ouvre un ticket et précise :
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

## Branches, CI et déploiement

```
feat/xxx ─┐
fix/xxx  ─┼─ PR ─▶ dev ─ PR ─▶ main ─▶ production (Vercel)
docs/xxx ─┘
```

- **`main` est la production.** On n'y pousse jamais directement : tout passe par une pull request, et un merge sur `main` déploie le site.
- **`dev` est la branche d'intégration.** Les branches de travail en partent et y reviennent par PR. Une PR `dev → main` part en production.
- **Préfixes des branches de travail :** `feat/` pour une fonctionnalité, `fix/` pour un bug, `data/` pour une fiche ou un univers, `docs/` pour la documentation, `chore/` pour la maintenance.
- **CI** (`.github/workflows/ci.yml`) : lint, types, tests et build, à chaque push sur une branche et sur chaque PR. Une PR ne peut être fusionnée que si la CI est verte.
- **CD** (`.github/workflows/deploy.yml`) : à chaque merge sur `main`, la CI est rejouée, puis le site est construit et mis en production sur Vercel. Les déploiements automatiques de Vercel sont coupés (`vercel.json`) pour que seule cette chaîne déploie.

### Mise en place (une seule fois)

1. **Vercel**
   - Créer le projet : importer le dépôt GitHub, framework Next.js.
   - Créer un token dans Account Settings → Tokens.
   - Lancer `npx vercel link` dans le dépôt : la commande crée `.vercel/project.json`, qui contient `orgId` et `projectId`.
2. **Secrets GitHub** (Settings → Secrets and variables → Actions) : `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
3. **Règles de branche GitHub** (Settings → Rules → Rulesets), pour `main` et `dev` :
   - exiger une pull request ;
   - exiger le statut `check` ;
   - bloquer les force push et la suppression.

### Calendrier des énigmes

- Les réponses sont tirées 400 jours à l'avance.
- Le build échoue quand il en reste moins de 60, c'est-à-dire environ 11 mois après le dernier tirage. Sans ce garde-fou, le site tomberait à court d'énigmes sans prévenir. Une CI rouge est le signal qu'il faut relancer le tirage.
- Pour prolonger le calendrier : `npm run schedule`, puis commit sur une branche `data/calendrier` et PR. Chaque `npm run data:<slug>` le prolonge aussi.

## Style

- **Commits :** messages courts à l'impératif (`feat:`, `fix:`, `data:`, `docs:`, `chore:`).
- **Pull requests :** une par sujet.
- **Code :** TypeScript strict, Tailwind, composants serveur par défaut. Commenter le pourquoi, pas le quoi.
