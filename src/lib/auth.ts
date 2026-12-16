import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { username } from "better-auth/plugins";
import { db } from "@/lib/db";
import { isValidPseudo, normalizePseudo } from "@/lib/pseudo";

const env = process.env;
/** Fournisseur gardé seulement si ses deux identifiants sont fournis. */
const provider = (id?: string, secret?: string) => (id && secret ? { clientId: id, clientSecret: secret } : undefined);
const providers = Object.fromEntries(
  Object.entries({
    google: provider(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET),
    discord: provider(env.DISCORD_CLIENT_ID, env.DISCORD_CLIENT_SECRET),
    facebook: provider(env.FACEBOOK_CLIENT_ID, env.FACEBOOK_CLIENT_SECRET),
  }).filter(([, v]) => v),
);

/** Fournisseurs configurés, dans l'ordre d'affichage ; vide sans base (comptes désactivés). */
export const enabledProviders = (db() ? Object.keys(providers) : []) as ("google" | "discord" | "facebook")[];

function createAuth() {
  const database = db();
  if (!database) return null;
  return betterAuth({
    database,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    // Pas de mot de passe : seulement Google, Discord et Facebook.
    socialProviders: providers,
    plugins: [
      username({
        minUsernameLength: 4,
        maxUsernameLength: 16,
        usernameValidator: isValidPseudo,
        displayUsernameValidator: isValidPseudo,
        usernameNormalization: normalizePseudo,
      }),
    ],
    user: { deleteUser: { enabled: true } },
    // En base : les 2 instances du conteneur partagent les compteurs.
    rateLimit: { enabled: true, storage: "database" },
    hooks: {
      // Le pseudo affiché (casse d'origine) doit être le pseudo réservé : sinon on pourrait afficher celui d'un autre.
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/update-user") return;
        const { username: u, displayUsername: d } = (ctx.body ?? {}) as { username?: unknown; displayUsername?: unknown };
        if (u === undefined && d === undefined) return;
        if (typeof u !== "string" || typeof d !== "string" || normalizePseudo(u) !== normalizePseudo(d)) {
          throw new APIError("BAD_REQUEST", { message: "username and displayUsername must match" });
        }
      }),
    },
  });
}

/** null sans DATABASE_URL (CI, build, dev sans base) : la connexion est alors désactivée. */
export const auth = createAuth();
