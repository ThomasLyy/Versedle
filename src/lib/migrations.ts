import type { Pool } from "pg";

/** Nos tables, dans l'ordre. Les tables de Better Auth (user, session, account…) sont créées avant, par lui (voir instrumentation.ts). */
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
