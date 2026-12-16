# Essais vérifiés et classement (phase 3) : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** la réponse ne quitte plus le serveur avant la victoire ou la révélation, les essais des joueurs connectés sur l'énigme du jour sont comptés par le serveur, et un classement du jour par univers en découle.

**Architecture:** une route `POST /api/guess` renvoie les verdicts d'une liste d'essais (sans état pour tous ; avec enregistrement en base pour un joueur connecté sur l'énigme du jour). Le plateau (`character-game.tsx`) affiche les verdicts reçus au lieu de les calculer. Le classement se lit dans la table `ranked`.

**Tech Stack:** Next 16.5, `pg`, Better Auth (phase 2).

**Spec:** `docs/superpowers/specs/2026-12-16-comptes-classement-versus-succes-design.md` (section « Phase 3 »). Prérequis : phase 2 livrée.

## Global Constraints

- Aucune réponse (id) dans une réponse réseau avant : victoire, ou révélation autorisée (énigme passée, ou `REVEAL_AFTER` = 5 essais).
- Le classement ne compte que : compte connecté, énigme du jour (heure de Paris, `todayKey()`), partie **commencée connecté** (premier essai reçu par le serveur), non révélée, gagnée.
- Rang : nombre d'essais croissant, puis `won_at - started_at` croissant (`started_at` = premier essai).
- Les fiches des persos restent dans la page (autocomplétion, affichage des lignes).
- Sans `DATABASE_URL`, tout marche sans classement (vérification sans état).
- Textes FR/EN dans `src/lib/i18n.ts`.

## Review Focus

- Page rechargée au 3ᵉ essai : les 3 lignes réapparaissent avec leurs couleurs. (Vérification Task 2.)
- Réseau lent (3G) : l'essai reste affiché « en cours » puis se colore ; double clic / double Entrée n'envoie pas deux fois le même essai. (Vérification Task 2.)
- Joueur connecté qui a commencé sans compte puis se connecte en cours de partie : il finit sa partie, n'apparaît pas au classement, et un message le dit. (Test Task 3 `rankedUpdate`.)
- Liste d'essais falsifiée envoyée par un joueur connecté (réécrire l'historique, retirer un essai, essai en double, id inconnu) : le serveur garde sa propre liste et renvoie ses lignes. (Test Task 3.)
- Minuit pile pendant une partie : l'essai envoyé à 00:00:01 pour la veille est traité comme une partie passée, pas au classement. (Test Task 1 sur `isRankedDay`.)

---

### Task 1: route `/api/guess` sans état

**Files:**
- Create: `src/lib/guess.ts`, `src/lib/guess.test.ts`, `src/app/api/guess/route.ts`
- Modify: `src/lib/game.ts` si besoin d'exporter un utilitaire

**Interfaces:**
- Produces :
  ```ts
  export type GuessRequest = { game: string; day: string; guesses: string[]; reveal?: boolean };
  export type GuessResponse = { rows: Verdict[][]; won: boolean; answer?: string; ranked?: RankState };
  export type RankState = "ranked" | "not-signed-in" | "started-signed-out" | "past" | "revealed";
  export function parseGuessRequest(body: unknown): GuessRequest | null; // guesses : ids uniques, ≤ 500
  export function evaluate(game: Game, answer: string, req: GuessRequest, today: string): GuessResponse | { error: 400 };
  export const isRankedDay = (day: string, today: string) => day === today;
  ```
- `evaluate` : 400 si un id est inconnu ou si un essai suit l'essai gagnant ; `rows[i]` = `game.attributes.map(a => compare(a, guess, answer))` ; `answer` présent si gagné, ou si `reveal` et (`day < today` ou `guesses.length >= REVEAL_AFTER`).
- Route : `isPlayable(day, start)` sinon 404 ; `Cache-Control: no-store`. Le jeu est chargé côté serveur dans la langue par défaut (les verdicts ne dépendent pas de la langue : vérifier que `compare` travaille sur des valeurs non localisées, sinon localiser dans la langue de la page passée en paramètre `lang`).

- [ ] **Step 1: Tests `evaluate`** : un faux essai → 1 ligne, `won: false`, pas d'`answer` ; puis la réponse → `won: true`, `answer` ; `reveal` à 4 essais le jour même → pas d'`answer` ; à 5 → `answer` ; `reveal` sur un jour passé à 0 essai → `answer` ; id inconnu → 400 ; essai après la victoire → 400. `isRankedDay("2026-12-15", "2026-12-16") === false`.
- [ ] **Step 2:** FAIL → implémenter → PASS. **Step 3: Commit** `feat(classement): vérification des essais côté serveur`

### Task 2: plateau branché sur le serveur

**Files:**
- Modify: `src/components/character-game.tsx` ; supprimer `src/app/api/answer/route.ts` (plus utilisé)
- Create: `src/components/guess-rows.tsx` (extrait de `character-game.tsx`, réutilisé en phase 4)

**Interfaces:**
- Consumes: `POST /api/guess`.
- Produces : `GuessRows({ game, lang, rows: { id: string; verdicts: Verdict[] | null }[], fresh?: number })` (une ligne `verdicts: null` = en attente, cases neutres animées) ; `AnswerLoader` remplacé par un chargement qui envoie les essais enregistrés (`loadPlay`) et reçoit leurs lignes.
- Un essai : ajouté tout de suite en attente, champ bloqué jusqu'à la réponse (pas d'envoi double), puis coloré. Échec réseau : la ligne est retirée et un message d'erreur s'affiche, l'essai n'est pas compté.
- Partage : les émojis viennent des `rows` reçues (plus besoin de la réponse).

- [ ] **Step 1:** extraire `GuessRows` sans changer le rendu (vérifier visuellement avant/après). **Step 2:** brancher le plateau sur `/api/guess`.
- [ ] **Step 3: Vérifier** : onglet Réseau, aucune réponse ne contient l'id avant la victoire ; rechargement au 3ᵉ essai ; limitation réseau « Slow 3G » ; révélation à 5 essais ; énigme passée depuis l'historique ; partage identique à avant.
- [ ] **Step 4:** `npm test`, `npm run lint`, `npm run build`. **Commit** `feat(classement): le plateau reçoit ses couleurs du serveur`

### Task 3: essais comptés pour les joueurs connectés

**Files:**
- Create: `src/lib/ranked.ts`, `src/lib/ranked.test.ts`
- Modify: `src/lib/migrations.ts`, `src/app/api/guess/route.ts`, `src/components/character-game.tsx` (message hors classement)

**Interfaces:**
- Migration 3 :
  ```sql
  create table ranked (
    user_id text not null references "user"(id) on delete cascade,
    slug text not null, day date not null,
    guesses text[] not null, eligible boolean not null,
    started_at timestamptz not null, won_at timestamptz, revealed boolean not null default false,
    primary key (user_id, slug, day)
  );
  create index ranked_board on ranked (slug, day) where eligible and won_at is not null and not revealed;
  ```
- Produces :
  ```ts
  export type Stored = { guesses: string[]; eligible: boolean; won: boolean; revealed: boolean } | null;
  export function rankedUpdate(stored: Stored, sent: string[], reveal: boolean): { guesses: string[]; eligible: boolean; revealed: boolean };
  ```
  Règles : `stored` nul et `sent.length <= 1` → nouvelle ligne éligible ; `stored` nul et `sent.length > 1` → `eligible: false` (commencée sans compte) ; `sent` = `stored.guesses` + 1 essai → on l'ajoute ; sinon on garde `stored.guesses` (les lignes renvoyées sont celles du serveur) ; partie gagnée ou révélée → plus rien n'est ajouté ; `reveal` → `revealed: true`.
- Route : si session et `isRankedDay`, transaction `select … for update` sur la ligne, `rankedUpdate`, upsert (`won_at = now()` à la victoire), puis `evaluate` sur `guesses` du serveur. `ranked` dans la réponse.

- [ ] **Step 1: Tests `rankedUpdate`** : chaque règle ci-dessus, plus réécriture (`["a","b"]` stocké, `["c","b","d"]` envoyé → garde `["a","b"]`), retrait (`["a"]` envoyé) → garde, doublon (`["a","b","b"]`) → garde.
- [ ] **Step 2:** FAIL → implémenter → PASS.
- [ ] **Step 3: Vérifier** : partie connectée → ligne `ranked` ; partie commencée déconnecté puis connexion → `eligible = false` et message « Partie commencée sans compte : pas classée aujourd'hui ».
- [ ] **Step 4: Commit** `feat(classement): essais comptés par le serveur`

### Task 4: classement du jour

**Files:**
- Create: `src/app/api/leaderboard/route.ts`, `src/app/[lang]/[game]/leaderboard/page.tsx`, `src/components/leaderboard.tsx`
- Modify: `src/components/character-game.tsx` (lien dans le panneau de victoire), `src/app/[lang]/[game]/page.tsx` (lien sous la bannière), `src/app/sitemap.ts`, `src/lib/i18n.ts`

**Interfaces:**
- `GET /api/leaderboard?game=…` (jour = `todayKey()`) → `{ day, total, top: { rank, pseudo, attempts, seconds }[], me?: { rank, attempts, seconds } }` ; top 50 ; `rank` à égalité stricte (essais et secondes) partagé ; `me` seulement avec session. Sans session : `Cache-Control: public, max-age=30`, avec session : `no-store`.
- Page : prérendue, liste chargée côté client, rafraîchie toutes les 30 s tant qu'elle est visible. Pseudo affiché tel quel en texte (jamais en HTML), `dir="auto"`. Ligne du joueur mise en avant, et « 12ᵉ sur 340 · top 4 % ». Non connecté : invitation à se connecter.
- Panneau de victoire : « Ta place : 12ᵉ sur 340 » + lien, ou la raison du `RankState` si non classé.

- [ ] **Step 1:** route (requête avec `row_number`/`rank()` sur `(array_length(guesses,1), won_at - started_at)`) ; tester à la main avec 3 comptes, dont deux à égalité.
- [ ] **Step 2:** page, composant, liens, textes.
- [ ] **Step 3: Vérifier** : pseudos `김민수`, `ナルトー好き`, `@neo-x` bien alignés ; changement de jour à minuit (classement vide) ; mobile 360 px.
- [ ] **Step 4:** `npm test`, `npm run lint`, `npm run build`. **Commit** `feat(classement): classement du jour par univers`
