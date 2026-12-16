import { auth } from "@/lib/auth";

/** Id du compte connecté pour cette requête ; null sans session (ou comptes désactivés). */
export async function userId(request: Request): Promise<string | null> {
  if (!auth) return null;
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.id ?? null;
}
