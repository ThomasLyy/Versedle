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

### Comptes (facultatif en local)

Sans base de données, le site marche normalement, sans bouton de connexion. Pour travailler sur les comptes, le classement ou le versus, il faut un PostgreSQL (16 ou plus) et un fichier `.env.local` (ignoré par git) :

```bash
# Postgres local, par exemple : docker run -e POSTGRES_PASSWORD=dev -p 5432:5432 postgres:17
DATABASE_URL=postgres://postgres:dev@localhost:5432/postgres
BETTER_AUTH_SECRET=<32 caractères aléatoires : openssl rand -base64 32>
BETTER_AUTH_URL=http://localhost:3000
# Au moins un fournisseur ; URL de retour : http://localhost:3000/api/auth/callback/<google|discord|facebook>
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

Les tables sont créées ou mises à jour à la première connexion à la base (`src/lib/prepare-db.ts`).

Avant d'ouvrir une pull request :

```bash
npm run lint && npm test && npm run build
```

Les tests SQL (`src/lib/db.integration.test.ts`) ne tournent qu'avec `TEST_DATABASE_URL`, une base **jetable** : ils la vident. La CI en fournit une ; en local, sans elle, ils sont sautés.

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
fix/xxx  ─┼─ PR ─▶ dev ─ PR ─▶ main ─▶ production (Scaleway)
docs/xxx ─┘
```

- **`main` est la production.** On n'y pousse jamais directement : tout passe par une pull request, et un merge sur `main` déploie le site.
- **`dev` est la branche d'intégration.** Les branches de travail en partent et y reviennent par PR. Une PR `dev → main` part en production.
- **Préfixes des branches de travail :** `feat/` pour une fonctionnalité, `fix/` pour un bug, `data/` pour une fiche ou un univers, `docs/` pour la documentation, `chore/` pour la maintenance.
- **CI** (`.github/workflows/ci.yml`) : lint, types, tests et build, sur chaque PR. Une PR ne peut être fusionnée que si la CI est verte et la branche à jour.
- **CD** (`.github/workflows/deploy.yml`) : à chaque merge sur `main` (code déjà vérifié par la CI de la PR), une image Docker du site (`Dockerfile`, serveur Next autonome) est poussée dans le registre Scaleway et mise en production sur Scaleway Serverless Containers (Paris). Le conteneur est créé au premier déploiement ; il s'éteint sans visite et monte à 2 instances au plus. Seules les 5 dernières images sont gardées dans le registre.

### Mise en place (une seule fois)

1. **Scaleway** (console, région Paris `fr-par`) :
   - Container Registry : créer un namespace **public** (gratuit jusqu'à 75 Go ; l'image ne contient aucun secret).
   - Serverless Containers : rien à faire. Le premier déploiement crée le namespace et le conteneur `versedle`.
   - IAM : créer une clé d'API pour le projet, et noter l'ID du projet et celui de l'organisation.
   - Domaine `versedle.net` (Domains and DNS) : un `ALIAS` sur la racine et un `CNAME` sur `www`, tous deux vers l'endpoint du conteneur (affiché dans la console après le 1er déploiement). Le déploiement suivant rattache les deux domaines au conteneur ; `www` redirige vers la racine (`next.config.ts`).
2. **GitHub, environnement `production`** (Settings → Environments → production) :
   - « Deployment branches » : `main` seulement ;
   - secrets d'environnement : `SCW_ACCESS_KEY`, `SCW_SECRET_KEY`, `SCW_DEFAULT_PROJECT_ID`, `SCW_DEFAULT_ORGANIZATION_ID`, `SCW_REGISTRY_NAMESPACE` (le nom du namespace du registre). Seul le déploiement depuis `main` peut les lire, pas la CI des autres branches ;
   - secret facultatif `GA_ID` : identifiant de mesure Google Analytics (`G-…`). Sans lui, ni bandeau cookies ni mesure d'audience. Pour essayer en local : `NEXT_PUBLIC_GA_ID=G-TEST npm run dev` ;
   - secrets facultatifs des comptes (sans eux : ni connexion, ni classement, ni versus) :
     - `DATABASE_URL` : chaîne de connexion de la base Scaleway Serverless SQL (`postgres://…?sslmode=require`) ;
     - `BETTER_AUTH_SECRET` : 32 caractères aléatoires ou plus (`openssl rand -base64 32`), à ne jamais changer ensuite (sinon toutes les sessions sautent) ;
     - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET`, `FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET` : un fournisseur sans ses deux valeurs n'est pas proposé. URL de retour à déclarer chez chacun : `https://versedle.net/api/auth/callback/<google|discord|facebook>` ;
     - ils sont passés au conteneur en variables d'environnement secrètes Scaleway, jamais inscrits dans l'image ;
   - Tout passe en secret : les logs des Actions sont publics sur un dépôt public, et seuls les secrets y sont masqués. Aucune valeur Scaleway ne doit apparaître dans le dépôt.
3. **Règles de branche GitHub** (Settings → Rules → Rulesets), une pour `main`, une pour `dev`, sans exception :
   - exiger une pull request, avec les conversations résolues ;
   - exiger le statut `check`, sur une branche à jour ;
   - bloquer les force push et la suppression ;
   - méthode de merge : **squash** vers `dev` (un commit par changement), **merge commit** de `dev` vers `main` (sinon les deux branches divergent).
4. **Réglages du dépôt** : suppression auto des branches après merge ; Advanced Security → secret scanning et push protection (un push contenant une clé est refusé).

### Calendrier des énigmes

- Les réponses sont tirées 400 jours à l'avance.
- Le build échoue quand il en reste moins de 60, c'est-à-dire environ 11 mois après le dernier tirage. Sans ce garde-fou, le site tomberait à court d'énigmes sans prévenir. Une CI rouge est le signal qu'il faut relancer le tirage.
- Pour prolonger le calendrier : `npm run schedule`, puis commit sur une branche `data/calendrier` et PR. Chaque `npm run data:<slug>` le prolonge aussi.

## Style

- **Commits :** messages courts à l'impératif (`feat:`, `fix:`, `data:`, `docs:`, `chore:`).
- **Pull requests :** une par sujet.
- **Code :** TypeScript strict, Tailwind, composants serveur par défaut. Commenter le pourquoi, pas le quoi.
