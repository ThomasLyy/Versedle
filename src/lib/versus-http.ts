import { db } from "@/lib/db";
import { hasLocale, type Locale } from "@/lib/i18n";
import { isCode } from "@/lib/versus";

export const NO_STORE = { "Cache-Control": "no-store" };
export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { ...NO_STORE, ...headers } });

const cookieName = (code: string) => `vs_${code}`;

/** Jeton du joueur dans ce salon (cookie httpOnly, limité aux routes du salon). */
export function tokenOf(request: Request, code: string): string | undefined {
  const name = cookieName(code);
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
}

export function tokenCookie(code: string, token: string): Record<string, string> {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  // 1 jour : un salon vit 1 h sans activité, une revanche en crée un autre.
  return { "Set-Cookie": `${cookieName(code)}=${token}; Path=/api/versus/${code}; HttpOnly; SameSite=Lax; Max-Age=86400${secure}` };
}

/** Base et code de salon valides, sinon la réponse d'erreur à renvoyer. */
export async function roomContext(ctx: { params: Promise<{ code: string }> }) {
  const pool = db();
  const { code } = await ctx.params;
  if (!pool || !isCode(code)) return { error: json({ error: "not found" }, 404) } as const;
  return { pool, code } as const;
}

export const langOf = (v: unknown): Locale => (typeof v === "string" && hasLocale(v) ? v : "en");

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  if (Number(request.headers.get("content-length") ?? 0) > 10_000) return null;
  const body = await request.json().catch(() => null);
  return body && typeof body === "object" ? (body as Record<string, unknown>) : null;
}
