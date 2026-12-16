import { connection } from "next/server";
import { enabledProviders } from "@/lib/auth";

/** Fournisseurs de connexion disponibles : { providers: [] } quand les comptes sont désactivés. */
export async function GET() {
  await connection(); // lu à l'exécution : les identifiants ne sont pas là au build
  return Response.json({ providers: enabledProviders }, { headers: { "Cache-Control": "public, max-age=300" } });
}
