# Comptes, classement, versus et succès : conception

Date : 16 décembre 2026. Validé avec le propriétaire au fil de la discussion ; les points marqués *(choix du concepteur)* sont des propositions à vérifier.

## Pourquoi

- **Compte :** retrouver sa progression (parties, séries, collection, succès) sur tous ses appareils.
- **Classement :** savoir où on se situe par rapport aux autres sur l'énigme du jour.
- **Versus :** affronter un ami en direct sur des énigmes tirées au hasard.
- **Succès :** donner des objectifs en plus de la collection, pour faire revenir les joueurs.

## Objectifs, non-objectifs, anti-objectifs

**Objectifs :** les quatre ci-dessus, livrés dans cet ordre : succès → compte → essais vérifiés et classement → versus.

**Non-objectifs (pour ce chantier) :**
- publicité (budget infra accepté : 20 €/mois au plus) ;
- connexion par e-mail ou mot de passe ;
- détection automatique de triche (séries de victoires en 1 essai…) ;
- classement « tous temps », liste d'amis, chat, spectateurs, classement Elo du versus.

**Anti-objectifs (échec même si « ça marche ») :**
- obliger à créer un compte pour jouer en solo ou en versus ;
- afficher publiquement le vrai nom d'un joueur ;
- une réponse lisible dans le réseau (onglet Réseau, requête copiée) avant la victoire ou la révélation ;
- un score que le navigateur pourrait déclarer lui-même ;
- ralentir l'arrivée sur une page de jeu (les pages restent prérendues).

## Contraintes

- Hébergement : Scaleway uniquement (conteneur serverless, 0 à 2 instances, s'endort sans visite). Rien ne peut vivre en mémoire du serveur : tout état partagé est en base.
- Base : **Scaleway Serverless SQL Database** (PostgreSQL, facturée à l'usage, s'endort aussi).
- Secrets (URL de base, secret d'auth, identifiants OAuth) : uniquement en secrets GitHub, passés au conteneur par le workflow de déploiement (variables d'environnement secrètes Scaleway). Jamais dans le dépôt, la doc ou les logs.
- Next.js 16.5 : lire `node_modules/next/dist/docs/` avant d'écrire du code (`cacheComponents` et `partialPrefetching` sont actifs). L'état de connexion se lit côté client pour garder les pages prérendues.
- Bilingue FR/EN : tous les textes dans `src/lib/i18n.ts` / `src/lib/pages.ts`.
- CSP stricte (`next.config.ts`) : pas de domaine tiers sauf nécessité (les redirections OAuth sont des navigations, pas des `fetch`).

## Approches envisagées

| | Approche | Pour | Contre |
|---|---|---|---|
| **A (retenue)** | Tout dans l'app Next : auth + base Postgres ; essais vérifiés par des routes API ; versus en direct par interrogation (~1 s) de l'état du salon en base. | Simple, tient avec l'instance qui s'endort et les 2 instances, tout chez Scaleway. | Jusqu'à ~1 s de décalage en versus (sans gêne pour un jeu de devinettes). |
| B | Comme A, mais versus en WebSocket. | Instantané. | Les 2 instances ne se parlent pas (il faudrait un bus de messages) ; connexions longues coupées par le conteneur. |
| C | Service tout-en-un (Supabase). | Rapide à monter. | Fournisseur hors Scaleway, paliers payants à part. |

Le propriétaire a choisi A et l'ordre de livraison.

## Phase 1 : succès (local, sans compte)

- Les succès sont **calculés** à partir des parties déjà enregistrées (`play:<slug>:<day>` dans le localStorage, `loadPlay`), comme la collection. Ils n'ont pas de stockage propre : quand les parties sont synchronisées (phase 2), les succès le sont aussi. Seul « déjà vu » (pour ne pas réafficher l'annonce) est gardé en local.
- Une fonction pure `achievements(plays)` dans `src/lib/`, testée par `node --test` comme `game.test.ts`.
- Affichage : une page « Succès » à côté de « Ta collection » (débloqués en couleur, verrouillés grisés avec leur condition et leur avancement), et une annonce discrète quand un succès se débloque après une partie.
- Liste de départ *(choix du concepteur, à valider par le propriétaire)* :
  - Première victoire ; 10, 100, 500 victoires (tous univers).
  - Trouvé en 1 essai ; trouvé en 2 essais ou moins 10 fois.
  - Série de 7, 30, 100 jours dans un même univers.
  - Joué 5, 15, tous les univers ; 5 univers gagnés le même jour.
  - Collection d'un univers à 25 %, 50 %, 100 %.
  - Une énigme passée gagnée depuis l'historique.
  - Versus (ajoutés en phase 4) : première partie, première victoire, 10 victoires. Les résultats de versus sont gardés en local (et synchronisés avec le compte) pour alimenter ces succès.

## Phase 2 : compte et synchronisation

- **Bibliothèque : Better Auth** (TypeScript, open source, maintenue ; l'équipe d'Auth.js l'a rejointe et Auth.js n'évolue plus). Sessions en base, cookies `httpOnly`/`Secure`/`SameSite`, protection CSRF, limitation de débit intégrée. Vérifier sa compatibilité avec Next 16.5 et suivre sa doc pour l'adaptateur Postgres.
- **Fournisseurs :** Google, Discord, Facebook. Pas de mot de passe. Facebook demande une app Meta en mode « Live », donc une URL de confidentialité et une URL ou une procédure de suppression des données : à préparer.
- **Pseudo :** choisi à la première connexion (proposé au hasard par défaut, modifiable). Règle validée par le propriétaire : 4 à 16 caractères ; lettres latines (accents compris), chiffres, `-`, `_`, `@`, japonais (hiragana, katakana, `ー`), chinois (han), coréen (hangul). Vérifié côté serveur après normalisation NFC, longueur comptée en caractères (points de code), donc pas d'espace, d'emoji, de caractère invisible ou d'inversion de sens d'écriture. Unique sans tenir compte de la casse. Requêtes toujours paramétrées. Le nom et l'e-mail venus du fournisseur ne sont jamais affichés. Pas d'avatar du fournisseur (évite d'ouvrir la CSP).
- **Données :** une table des parties par compte, une ligne par (compte, univers, jour), avec les champs de `Play` et une date de mise à jour.
- **Fusion à la connexion :** toutes les parties du navigateur sont versées dans le compte. Si un même (univers, jour) existe des deux côtés, on garde la meilleure : gagnée > non gagnée ; à égalité, moins d'essais ; sinon la plus avancée. Puis les parties du compte redescendent dans le localStorage.
- **Ensuite :** le localStorage reste le cache de lecture (rien ne change pour les composants qui lisent les parties) ; chaque `savePlay` d'un joueur connecté est aussi envoyée au serveur ; à chaque chargement de page connecté, une synchronisation complète.
- **Déconnexion** *(choix du concepteur)* : les parties sont effacées du navigateur, pour ne rien laisser sur un appareil partagé (elles restent dans le compte).
- **Suppression du compte :** bouton dans la page compte, efface tout côté serveur (exigence RGPD).
- **Pop-up d'invitation :** si pas connecté, après la première victoire du jour (tous univers confondus), au plus une fois par jour. Texte du genre « Enregistre-toi pour retrouver ta progression sur tous tes appareils », avec les trois boutons de connexion et « Plus tard ».
- **Page Confidentialité** (`src/lib/pages.ts`, FR et EN) réécrite : données collectées (identifiant du fournisseur, e-mail, pseudo, parties, résultats de versus), finalité, hébergement Scaleway en France, durée de conservation, suppression du compte, cookies de session (strictement nécessaires, donc hors bandeau de consentement).

## Phase 3 : essais vérifiés par le serveur, puis classement

- **La réponse ne part plus au navigateur avant la fin.** `/api/answer` ne renvoie plus l'id. Une route reçoit (univers, jour, essais) et renvoie pour chaque essai les verdicts par indice (`compare`, déjà côté serveur possible) et si c'est gagné ; l'id n'est renvoyé qu'à la victoire ou à la révélation (après `REVEAL_AFTER` essais). Les fiches des persos restent envoyées au client (autocomplétion, affichage des lignes) : seule l'identité de la réponse est cachée.
- **Recharger la page en cours de partie** doit redonner les lignes : le client renvoie la liste de ses essais et reçoit leurs verdicts.
- **Sans compte :** vérification sans état (pas d'écriture en base). Le jeu marche comme avant, simplement sans réponse lisible.
- **Avec compte, énigme du jour :** chaque essai est enregistré par le serveur, dans l'ordre et sans retour possible. C'est ce compte d'essais, et lui seul, qui sert au classement. Les parties en retard (historique) et les réponses révélées n'entrent pas au classement. Une partie du jour commencée sans être connecté non plus *(choix du concepteur)* : sinon on pourrait chercher sans compte puis rejouer la bonne réponse connecté.
- **Classement :** par univers, pour l'énigme du jour (remis à zéro à minuit, heure de Paris). Rang par nombre d'essais ; à égalité, le plus rapide entre le premier essai et la victoire *(choix du concepteur)*. Affiche le top (50) et la place du joueur (« 12ᵉ sur 340, top 4 % »). Visible par tous ; on n'y figure qu'avec un compte.
- Le partage (grille d'émojis) et la collection continuent de fonctionner : le client connaît la réponse dès la victoire.

## Phase 4 : versus en direct

- **Pas de compte requis.** Le créateur choisit 1 à 5 univers et Best of 5, 7 ou 9, obtient un lien de salon à envoyer ; l'ami ouvre le lien et choisit un pseudo. L'identité de chaque joueur dans un salon est un jeton aléatoire en cookie `httpOnly`. Deux joueurs exactement.
- **Manche :** le serveur tire au hasard un univers parmi ceux choisis, puis un perso (hors univers masqués ; dans le même vivier que le calendrier quotidien *(choix du concepteur)*, pour éviter les persos introuvables). Les deux cherchent le même perso ; la réponse reste côté serveur comme en phase 3.
- **Vainqueur d'une manche :** moins d'essais ; à égalité, le plus rapide depuis le début de la manche. La manche se termine dès que l'issue est jouée (ex. A a trouvé en 3, B en est à 3 sans trouver). Un joueur peut abandonner une manche (il la perd) *(choix du concepteur)*.
- **Partie :** gagnée par le premier à (N+1)/2 manches. Bouton « Revanche » à la fin.
- **Direct :** chaque joueur interroge l'état du salon environ chaque seconde (essais et verdicts de l'adversaire visibles, mais pas les persos proposés tant que la manche n'est pas finie *(choix du concepteur)*, pour ne pas souffler).
- **Déconnexion :** sans nouvelle d'un joueur pendant plus d'une minute, l'autre gagne la partie.
- **Ménage :** les salons inactifs depuis plus d'une heure sont supprimés.
- **Coût :** l'interrogation chaque seconde tient la base éveillée pendant les parties. Vérifier la facturation Serverless SQL et, si besoin, espacer l'interrogation.

## À faire par le propriétaire

- Créer la base Serverless SQL chez Scaleway.
- Créer les applications OAuth : Google Cloud Console, Discord Developer Portal, Meta for Developers (URL de retour sur `https://versedle.net`).
- Ranger les identifiants en secrets GitHub (`production`). Le constructeur ajoute leur passage au conteneur dans `deploy.yml`.

## Laissé au constructeur

Schéma exact des tables et migrations, client Postgres, découpage des routes API, format des messages, nombre de lignes du classement, mise en page des nouvelles pages (en suivant `docs/design-system.md`), textes exacts (en suivant `docs/brand-guidelines.md`), tests de chaque phase.
