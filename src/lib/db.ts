import { Pool } from "pg";

let pool: Pool | null | undefined;
let ready: Promise<void> | undefined;

/** Base mise à jour à la première connexion, pas au démarrage : un conteneur réveillé par une page ou un robot ne réveille pas la base. */
const prepare = (url: string) =>
  (ready ??= import("@/lib/prepare-db")
    .then((m) => m.prepareDb(url))
    // On journalise et on continue : seules les requêtes concernées échoueront. Nouvel essai à la prochaine connexion.
    .catch((error) => {
      ready = undefined;
      console.error("[db] mise à jour de la base impossible", error);
    }));

/** Connexion à la base (Scaleway Serverless SQL) ; null sans DATABASE_URL : le site marche alors sans compte. */
export function db(): Pool | null {
  if (pool === undefined) {
    const url = process.env.DATABASE_URL;
    // Peu de connexions : la base est facturée à l'usage et le conteneur a au plus 2 instances.
    pool = url ? new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 15_000, onConnect: () => prepare(url) }) : null;
  }
  return pool;
}
