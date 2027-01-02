import type { Pool } from "pg";

/** Nos tables, dans l'ordre. Les tables de Better Auth (user, session, account…) sont créées avant, par lui (voir prepare-db.ts). */
export const migrations: { id: number; sql: string }[] = [
  {
    id: 2,
    sql: `create table plays (
      user_id text not null references "user"(id) on delete cascade,
      slug text not null,
      day date not null,
      play jsonb not null,
      updated_at timestamptz not null default now(),
      primary key (user_id, slug, day)
    )`,
  },
  {
    id: 3,
    sql: `create table ranked (
      user_id text not null references "user"(id) on delete cascade,
      slug text not null,
      day date not null,
      guesses text[] not null,
      eligible boolean not null,
      started_at timestamptz not null default now(),
      won_at timestamptz,
      revealed boolean not null default false,
      primary key (user_id, slug, day)
    );
    create index ranked_board on ranked (slug, day) where eligible and won_at is not null and not revealed`,
  },
  {
    id: 4,
    sql: `create table versus_rooms (
      code text primary key,
      slugs text[] not null,
      best_of int not null,
      status text not null default 'waiting',
      wins int[] not null default '{0,0}',
      winner int,
      rematch text,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
    create index versus_rooms_updated on versus_rooms (updated_at);
    create table versus_players (
      code text not null references versus_rooms on delete cascade,
      seat int not null,
      token_hash text not null,
      pseudo text not null,
      user_id text references "user"(id) on delete set null,
      last_seen timestamptz not null default now(),
      primary key (code, seat)
    );
    create table versus_rounds (
      code text not null references versus_rooms on delete cascade,
      n int not null,
      slug text not null,
      answer text not null,
      started_at timestamptz not null,
      ended_at timestamptz,
      winner int,
      gave_up boolean[] not null default '{false,false}',
      primary key (code, n)
    );
    create table versus_guesses (
      code text not null,
      n int not null,
      seat int not null,
      k int not null,
      guess text not null,
      at timestamptz not null default now(),
      primary key (code, n, seat, k),
      foreign key (code, n) references versus_rounds on delete cascade
    )`,
  },
  {
    id: 5,
    sql: `create table versus_results (
      user_id text not null references "user"(id) on delete cascade,
      code text not null,
      won boolean not null,
      primary key (user_id, code)
    )`,
  },
  {
    id: 6,
    sql: `alter table versus_rooms add column draw_on_tie boolean not null default false;
    alter table versus_rounds add column ready boolean[] not null default '{false,false}';
    create table versus_matches (
      code text primary key,
      finished_at timestamptz not null default now(),
      user0 text not null references "user"(id) on delete cascade,
      user1 text not null references "user"(id) on delete cascade,
      pseudo0 text not null,
      pseudo1 text not null,
      wins int[] not null,
      winner int not null
    );
    create index versus_matches_user0 on versus_matches (user0, finished_at desc);
    create index versus_matches_user1 on versus_matches (user1, finished_at desc)`,
  },
  // Palier de générations du salon (gen.ts) ; null : toutes.
  { id: 7, sql: `alter table versus_rooms add column max_gen int` },
  {
    // Course jusqu'à 8 (best_of : nombre de manches) et chrono par essai. ranking : sièges classés, pour une manche de course.
    id: 8,
    sql: `alter table versus_rooms add column race boolean not null default false;
    alter table versus_rounds add column ranking int[];
    alter table versus_rounds add column timed_out boolean[] not null default '{false,false}'`,
  },
];

/** Joue les migrations manquantes, une instance à la fois (verrou consultatif : le conteneur peut démarrer 2 instances). */
export async function migrate(pool: Pool, list = migrations): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("select pg_advisory_lock(727001)");
    await client.query("create table if not exists schema_migrations (id int primary key, at timestamptz not null default now())");
    const done = new Set((await client.query<{ id: number }>("select id from schema_migrations")).rows.map((r) => r.id));
    for (const m of list) {
      if (done.has(m.id)) continue;
      await client.query("begin");
      try {
        await client.query(m.sql);
        await client.query("insert into schema_migrations (id) values ($1)", [m.id]);
        await client.query("commit");
      } catch (e) {
        await client.query("rollback");
        throw e;
      }
    }
  } finally {
    await client.query("select pg_advisory_unlock(727001)").catch(() => {});
    client.release();
  }
}
