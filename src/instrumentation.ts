/** Au démarrage du serveur : met la base à jour (tables de Better Auth, puis les nôtres). Rien sans DATABASE_URL. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.DATABASE_URL) return;
  // Une erreur ici ferait échouer toutes les pages : base injoignable ou mal configurée, on la journalise
  // et le site reste en ligne (seuls comptes, classement et versus échouent).
  try {
    const [{ db }, { migrate }, { auth }, { getMigrations }] = await Promise.all([
      import("@/lib/db"),
      import("@/lib/migrations"),
      import("@/lib/auth"),
      import("better-auth/db/migration"),
    ]);
    const pool = db()!;
    // Verrou partagé avec migrate() : une seule instance crée les tables de Better Auth.
    const client = await pool.connect();
    try {
      await client.query("select pg_advisory_lock(727000)");
      const { runMigrations } = await getMigrations(auth!.options);
      await runMigrations();
    } finally {
      await client.query("select pg_advisory_unlock(727000)").catch(() => {});
      client.release();
    }
    await migrate(pool);
  } catch (error) {
    console.error("[instrumentation] mise à jour de la base impossible", error);
  }
}
