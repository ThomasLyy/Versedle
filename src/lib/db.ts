import { Pool } from "pg";

let pool: Pool | null | undefined;

/** Connexion à la base (Scaleway Serverless SQL) ; null sans DATABASE_URL : le site marche alors sans compte. */
export function db(): Pool | null {
  if (pool === undefined) {
    const url = process.env.DATABASE_URL;
    // Peu de connexions : la base est facturée à l'usage et le conteneur a au plus 2 instances.
    pool = url ? new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 15_000 }) : null;
  }
  return pool;
}
