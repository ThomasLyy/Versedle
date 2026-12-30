// Tests sur une vraie base Postgres : migrations, comptes (parties et versus), essais classés, classement, versus de bout en bout.
// Lancés seulement avec TEST_DATABASE_URL (la CI fournit une base vide ; en local : une base jetable, elle est vidée).
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import type { Pool } from "pg";

const url = process.env.TEST_DATABASE_URL;
const skip = !url && "TEST_DATABASE_URL absent";

let pool: Pool;
const mods = {} as {
  answers: typeof import("./answers.ts");
  plays: typeof import("./plays-db.ts");
  ranked: typeof import("./ranked-db.ts");
  board: typeof import("./leaderboard-db.ts");
  game: typeof import("./game.ts");
  create: typeof import("../app/api/versus/route.ts");
  join: typeof import("../app/api/versus/[code]/join/route.ts");
  state: typeof import("../app/api/versus/[code]/route.ts");
  guess: typeof import("../app/api/versus/[code]/guess/route.ts");
  giveUp: typeof import("../app/api/versus/[code]/give-up/route.ts");
  rematch: typeof import("../app/api/versus/[code]/rematch/route.ts");
  ready: typeof import("../app/api/versus/[code]/ready/route.ts");
  versusDb: typeof import("./versus-db.ts");
};

before(async () => {
  if (!url) return;
  // Avant tout import : la base et Better Auth se configurent au chargement.
  Object.assign(process.env, {
    DATABASE_URL: url,
    NEXT_RUNTIME: "nodejs",
    BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret",
    BETTER_AUTH_URL: "http://localhost:3000",
  });
  const { prepareDb } = await import("./prepare-db.ts");
  await Promise.all([prepareDb(url!), prepareDb(url!)]); // deux instances à la fois : une seule crée les tables
  await prepareDb(url!); // une autre plus tard : rien à refaire, pas d'erreur
  pool = (await import("./db.ts")).db()!;
  await pool.query(`truncate "user", versus_rooms cascade`);
  for (const [id, name] of [["u1", "Alice"], ["u2", "Bob"], ["u3", "Triche"]]) {
    await pool.query(
      `insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt", username, "displayUsername")
       values ($1, $2, $1 || '@test.invalid', true, now(), now(), lower($2), $2)`,
      [id, name],
    );
  }
  Object.assign(mods, {
    answers: await import("./answers.ts"),
    plays: await import("./plays-db.ts"),
    ranked: await import("./ranked-db.ts"),
    board: await import("./leaderboard-db.ts"),
    game: await import("./game.ts"),
    create: await import("../app/api/versus/route.ts"),
    join: await import("../app/api/versus/[code]/join/route.ts"),
    state: await import("../app/api/versus/[code]/route.ts"),
    guess: await import("../app/api/versus/[code]/guess/route.ts"),
    giveUp: await import("../app/api/versus/[code]/give-up/route.ts"),
    rematch: await import("../app/api/versus/[code]/rematch/route.ts"),
    ready: await import("../app/api/versus/[code]/ready/route.ts"),
    versusDb: await import("./versus-db.ts"),
  });
});

after(async () => {
  await pool?.end();
});

const play = (guesses: string[], won: boolean) => ({ guesses, won, late: false });

test("compte : fusion des parties (la meilleure gagne) et versus (le premier résultat reste)", { skip }, async () => {
  const { saveToAccount, loadAccount } = mods.plays;
  const full = await saveToAccount(pool, "u1", [
    { slug: "pokemon", day: "2026-12-01", play: play(["a", "b", "c"], true) },
    { slug: "naruto", day: "2026-12-01", play: play(["x"], false) },
  ], [], true);
  assert.equal(full.entries.length, 2);

  // Une seule partie envoyée : seules les lignes touchées reviennent.
  const better = await saveToAccount(pool, "u1", [{ slug: "pokemon", day: "2026-12-01", play: play(["b", "c"], true) }], [], false);
  assert.deepEqual(better.entries.map((e) => e.play.guesses), [["b", "c"]]);
  const worse = await saveToAccount(pool, "u1", [{ slug: "pokemon", day: "2026-12-01", play: play(["a", "z", "y", "c"], true) }], [], false);
  assert.deepEqual(worse.entries, []);

  // Deux envois simultanés pour un jour encore absent du compte : la victoire ne doit pas être écrasée.
  await Promise.all([
    saveToAccount(pool, "u1", [{ slug: "pokemon", day: "2026-12-02", play: play(["a", "b"], false) }], [], true),
    saveToAccount(pool, "u1", [{ slug: "pokemon", day: "2026-12-02", play: play(["a", "b", "c"], true) }], [], false),
  ]);
  const raced = (await loadAccount(pool, "u1")).entries.find((e) => e.day === "2026-12-02")!;
  assert.equal(raced.play.won, true);

  await saveToAccount(pool, "u1", [], [{ code: "ABCDEFGH", won: true }], false);
  await saveToAccount(pool, "u1", [], [{ code: "ABCDEFGH", won: false }], false);
  const account = await loadAccount(pool, "u1");
  assert.equal(account.entries.length, 3);
  assert.deepEqual(account.entries.find((e) => e.slug === "pokemon")!.play.guesses, ["b", "c"]);
  assert.deepEqual(account.versus, [{ code: "ABCDEFGH", won: true }]);
});

test("classement : essais comptés par le serveur, égalités, partie commencée sans compte, premiers coups à répétition", { skip }, async () => {
  const { recordRanked } = mods.ranked;
  const today = mods.game.todayKey();
  const p = mods.answers.puzzle("pokemon", today, "en")!;
  const [w1, w2] = p.game.characters.map((c) => c.id).filter((id) => id !== p.answer);
  const req = (guesses: string[]) => ({ game: "pokemon", day: today, lang: "en" as const, guesses });

  assert.equal((await recordRanked(pool, "u1", req([w1]), p, today)).ranked, "ranked");
  // Un essai réécrit est ignoré : le serveur garde sa liste et la renvoie.
  const rewrite = await recordRanked(pool, "u1", req([w2, p.answer]), p, today);
  assert.equal(rewrite.won, false);
  assert.deepEqual(rewrite.guesses, [w1]);
  const won = await recordRanked(pool, "u1", req([w1, p.answer]), p, today);
  assert.equal(won.won, true);
  assert.equal(won.answer, p.answer);

  assert.equal((await recordRanked(pool, "u2", req([p.answer]), p, today)).won, true);

  // Partie commencée ailleurs (2 essais d'un coup) : pas classée.
  await pool.query(`insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt", username, "displayUsername")
                    values ('u5', 'Eve', 'u5@test.invalid', true, now(), now(), 'eve', 'Eve')`);
  assert.equal((await recordRanked(pool, "u5", req([w1, p.answer]), p, today)).ranked, "started-signed-out");

  // Triche : déjà trouvé en 2 essais ou moins 3 des jours précédents (un faux essai puis la réponse), puis aujourd'hui pareil.
  for (const back of [1, 2, 4]) {
    await pool.query(
      `insert into ranked (user_id, slug, day, guesses, eligible, started_at, won_at)
       values ('u3', 'pokemon', $1::date - $2::int, array['w', 'x'], true, now(), now())`,
      [today, back],
    );
  }
  assert.equal((await recordRanked(pool, "u3", req([w2]), p, today)).ranked, "ranked");
  assert.equal((await recordRanked(pool, "u3", req([w2, p.answer]), p, today)).won, true);

  const board = await mods.board.leaderboard(pool, "pokemon", today, "u1");
  assert.deepEqual(board.top.map((e) => [e.pseudo, e.rank, e.attempts]), [["Bob", 1, 1], ["Alice", 2, 2]]);
  assert.equal(board.total, 2);
  assert.equal(board.me?.rank, 2);
});

test("palier de générations : jamais enregistré au classement", { skip }, async () => {
  const { POST } = await import("../app/api/guess/route.ts");
  const count = async () => (await pool.query("select count(*)::int as n from ranked")).rows[0].n;
  const before = await count();
  const day = mods.game.todayKey();
  const send = async (gen?: number) =>
    (await (await POST(new Request("http://localhost/api/guess", { method: "POST", body: JSON.stringify({ game: "pokemon", day, lang: "en", guesses: ["Pikachu"], gen }) }))).json()).ranked;
  assert.equal(await send(), "not-signed-in");
  assert.equal(await send(3), "limited"); // décidé avant même de lire la session
  assert.equal(await count(), before);
});

test("versus : partie complète, spectateur, salon complet, égalité, prêt, abandon refusé après la fin, revanche, historique", { skip, timeout: 30_000 }, async () => {
  const call = async (handler: (r: Request, ctx: never) => Promise<Response>, path: string, opts: { body?: unknown; cookie?: string; code?: string } = {}) => {
    const res = await handler(
      new Request(`http://localhost${path}`, {
        method: opts.body === undefined ? "GET" : "POST",
        headers: { "content-type": "application/json", ...(opts.cookie && { cookie: opts.cookie }) },
        ...(opts.body !== undefined && { body: JSON.stringify(opts.body) }),
      }),
      { params: Promise.resolve({ code: opts.code ?? "" }) } as never,
    );
    return { status: res.status, body: await res.json(), cookie: res.headers.get("set-cookie")?.split(";")[0] };
  };

  const created = await call(mods.create.POST, "/api/versus", { body: { slugs: ["pokemon"], bestOf: 5, drawOnTie: false, pseudo: "Alice" } });
  assert.equal(created.status, 200);
  const code = created.body.code as string;
  const a = created.cookie!;
  const joined = await call(mods.join.POST, `/api/versus/${code}/join`, { code, body: { pseudo: "Bobby", lang: "en" } });
  assert.equal(joined.status, 200);
  const b = joined.cookie!;
  assert.equal((await call(mods.join.POST, `/api/versus/${code}/join`, { code, body: { pseudo: "Carol", lang: "en" } })).status, 409);

  const spectator = await call(mods.state.GET, `/api/versus/${code}?lang=en`, { code });
  assert.equal(spectator.body.seat, null);
  assert.equal(spectator.body.round, undefined);

  const today = mods.game.todayKey();
  for (let n = 1; n <= 3; n++) {
    // Pas d'attente du compte à rebours : la manche commence tout de suite.
    await pool.query("update versus_rounds set started_at = now() - interval '1 second' where code = $1 and n = $2", [code, n]);
    const { rows } = await pool.query<{ answer: string }>("select answer from versus_rounds where code = $1 and n = $2", [code, n]);
    const answer = rows[0].answer;
    // Jamais la réponse du jour ni une à venir.
    assert.notEqual(answer, mods.answers.puzzle("pokemon", today, "en")!.answer);

    const before = await call(mods.state.GET, `/api/versus/${code}?lang=en`, { code, cookie: a });
    assert.equal(before.body.round.n, n);
    assert.equal(before.body.round.answer, undefined);

    const r = await call(mods.guess.POST, `/api/versus/${code}/guess`, { code, cookie: b, body: { n, guess: answer, lang: "en" } });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.wins, [0, n]);
    // Essai après avoir trouvé : refusé.
    assert.equal((await call(mods.guess.POST, `/api/versus/${code}/guess`, { code, cookie: b, body: { n, guess: answer, lang: "en" } })).status, 409);
  }

  const end = await call(mods.state.GET, `/api/versus/${code}?lang=en`, { code, cookie: a });
  assert.equal(end.body.status, "finished");
  assert.equal(end.body.winner, 1);
  assert.equal(typeof end.body.round.answer, "string");
  assert.equal((await call(mods.giveUp.POST, `/api/versus/${code}/give-up`, { code, cookie: a, body: { n: 3, lang: "en" } })).status, 409);

  // Revanche demandée longtemps après (salon inactif depuis plus d'une heure) : le salon verrouillé ne disparaît pas en route.
  await pool.query("update versus_rooms set updated_at = now() - interval '2 hours' where code = $1", [code]);
  const r1 = await call(mods.rematch.POST, `/api/versus/${code}/rematch`, { code, cookie: a, body: {} });
  const r2 = await call(mods.rematch.POST, `/api/versus/${code}/rematch`, { code, cookie: b, body: {} });
  assert.equal(r1.status, 200);
  assert.equal(r2.body.code, r1.body.code);
  assert.notEqual(r1.body.code, code);

  // Adversaire sans nouvelle depuis plus de 60 s : celui qui reste gagne la partie.
  // Entre deux comptes : la partie gagnée au temps entre dans leur historique.
  const left = await call(mods.create.POST, "/api/versus", { body: { slugs: ["pokemon"], bestOf: 5, pseudo: "Alice" } });
  const code2 = left.body.code as string;
  await call(mods.join.POST, `/api/versus/${code2}/join`, { code: code2, body: { pseudo: "Bobby", lang: "en" } });
  await pool.query("update versus_players set user_id = case seat when 0 then 'u1' else 'u2' end where code = $1", [code2]);
  await pool.query("update versus_players set last_seen = now() - interval '2 minutes' where code = $1 and seat = 1", [code2]);
  const alone = await call(mods.state.GET, `/api/versus/${code2}?lang=en`, { code: code2, cookie: left.cookie });
  assert.equal(alone.body.status, "finished");
  assert.equal(alone.body.winner, 0);
  assert.deepEqual(alone.body.record, [1, 0]);
  const history = await mods.versusDb.versusHistory(pool, "u2");
  assert.deepEqual(history.opponents, [{ pseudo: "Alice", wins: 0, losses: 1 }]);
  assert.deepEqual(
    history.matches.map(({ code, opponent, mine, theirs, won }) => ({ code, opponent, mine, theirs, won })),
    [{ code: code2, opponent: "Alice", mine: 0, theirs: 0, won: false }],
  );

  // Égalité = manche nulle (réglage par défaut) : l'autre a droit au même nombre d'essais ; même nombre → manche rejouée sans point.
  const tie = await call(mods.create.POST, "/api/versus", { body: { slugs: ["pokemon"], bestOf: 3, pseudo: "Alice" } });
  const code3 = tie.body.code as string;
  const tb = (await call(mods.join.POST, `/api/versus/${code3}/join`, { code: code3, body: { pseudo: "Bobby", lang: "en" } })).cookie!;
  await pool.query("update versus_rounds set started_at = now() - interval '1 second' where code = $1", [code3]);
  const answer3 = (await pool.query<{ answer: string }>("select answer from versus_rounds where code = $1 and n = 1", [code3])).rows[0].answer;
  const first = await call(mods.guess.POST, `/api/versus/${code3}/guess`, { code: code3, cookie: tb, body: { n: 1, guess: answer3, lang: "en" } });
  assert.equal(first.body.round.ended, false);
  assert.deepEqual(first.body.round.found, [false, true]);
  const second = await call(mods.guess.POST, `/api/versus/${code3}/guess`, { code: code3, cookie: tie.cookie, body: { n: 1, guess: answer3, lang: "en" } });
  assert.deepEqual(second.body.wins, [0, 0]);
  assert.equal(second.body.last.winner, null);
  assert.equal(second.body.round.n, 2);
  // Récap : 30 s au plus, 3 s une fois les deux prêts.
  const startsIn = (s: { round: { startsAt: string }; now: string }) => Date.parse(s.round.startsAt) - Date.parse(s.now);
  assert.ok(startsIn(second.body) > 20_000);
  const ready1 = await call(mods.ready.POST, `/api/versus/${code3}/ready`, { code: code3, cookie: tie.cookie, body: { n: 2, lang: "en" } });
  assert.deepEqual(ready1.body.round.ready, [true, false]);
  assert.ok(startsIn(ready1.body) > 20_000);
  const ready2 = await call(mods.ready.POST, `/api/versus/${code3}/ready`, { code: code3, cookie: tb, body: { n: 2, lang: "en" } });
  assert.ok(startsIn(ready2.body) <= 3000);
  assert.equal((await call(mods.ready.POST, `/api/versus/${code3}/ready`, { code: code3, cookie: tb, body: { n: 1, lang: "en" } })).status, 409);

  // Palier de générations : réponse dans le palier, essai hors palier refusé, revanche au même palier.
  const tier = await call(mods.create.POST, "/api/versus", { body: { slugs: ["pokemon"], bestOf: 3, pseudo: "Alice", gen: 1 } });
  const code4 = tier.body.code as string;
  await call(mods.join.POST, `/api/versus/${code4}/join`, { code: code4, body: { pseudo: "Bobby", lang: "en" } });
  await pool.query("update versus_rounds set started_at = now() - interval '1 second' where code = $1", [code4]);
  const answer4 = (await pool.query<{ answer: string }>("select answer from versus_rounds where code = $1", [code4])).rows[0].answer;
  assert.ok(mods.answers.localGame("pokemon", "en", 1)!.characters.some((c) => c.id === answer4));
  const guess4 = (guess: string) => call(mods.guess.POST, `/api/versus/${code4}/guess`, { code: code4, cookie: tier.cookie, body: { n: 1, guess, lang: "en" } });
  assert.equal((await guess4("Chikorita")).status, 400);
  const ok4 = await guess4(answer4);
  assert.equal(ok4.status, 200);
  assert.equal(ok4.body.gen, 1);
  await pool.query("update versus_rooms set status = 'finished', winner = 0 where code = $1", [code4]);
  const again = await call(mods.rematch.POST, `/api/versus/${code4}/rematch`, { code: code4, cookie: tier.cookie, body: {} });
  assert.equal((await pool.query("select max_gen from versus_rooms where code = $1", [again.body.code])).rows[0].max_gen, 1);

  // Revanche de revanche : ne retire pas un perso des parties précédentes tant qu'il en reste un autre.
  const { drawable } = await import("./versus.ts");
  const { games } = await import("../games/index.ts");
  const ids = drawable(games.find((g) => g.slug === "valorant")!, today);
  const small = await call(mods.create.POST, "/api/versus", { body: { slugs: ["valorant"], bestOf: 3, pseudo: "Alice" } });
  let room = small.body.code as string;
  let cookie = small.cookie;
  for (const played of [ids.slice(0, 10), ids.slice(10, -1)]) {
    await pool.query("insert into versus_rounds (code, n, slug, answer, started_at) select $1, i, 'valorant', id, now() from unnest($2::text[]) with ordinality as t(id, i)", [room, played]);
    await pool.query("update versus_rooms set status = 'finished', winner = 0 where code = $1", [room]);
    const next = await call(mods.rematch.POST, `/api/versus/${room}/rematch`, { code: room, cookie, body: {} });
    room = next.body.code;
    cookie = next.cookie;
  }
  await call(mods.join.POST, `/api/versus/${room}/join`, { code: room, body: { pseudo: "Bobby", lang: "en" } });
  assert.equal((await pool.query("select answer from versus_rounds where code = $1 and n = 1", [room])).rows[0].answer, ids.at(-1));
});
