import { getMigrations } from "better-auth/db/migration";
import { Pool } from "pg";
import { auth } from "@/lib/auth";
import { migrate } from "@/lib/migrations";

/** Met la base à jour : tables de Better Auth, puis les nôtres. Connexions à part : celles de db() attendent la fin. */
export async function prepareDb(url: string): Promise<void> {
  const pool = new Pool({ connectionString: url, max: 3, connectionTimeoutMillis: 15_000 });
  try {
    // Verrou partagé avec migrate() : une seule instance crée les tables de Better Auth.
    const client = await pool.connect();
    try {
      await client.query("select pg_advisory_lock(727000)");
      const { runMigrations } = await getMigrations({ ...auth!.options, database: pool });
      await runMigrations();
    } finally {
      await client.query("select pg_advisory_unlock(727000)").catch(() => {});
      client.release();
    }
    await migrate(pool);
  } finally {
    await pool.end();
  }
}
