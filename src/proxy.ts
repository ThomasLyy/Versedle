import { NextResponse, type NextRequest } from "next/server";
import { hasLocale, pickLocale } from "@/lib/i18n";

// Toute URL sans préfixe de langue (/, /genshin…) est redirigée vers /fr/… ou /en/… selon le navigateur.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (hasLocale(pathname.split("/")[1] ?? "")) return;

  request.nextUrl.pathname = `/${pickLocale(request.headers.get("accept-language"))}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Ni les fichiers internes, ni l'API, ni les fichiers statiques (favicon.ico…), ni les pages déjà en /fr ou /en.
  matcher: ["/((?!_next|api/|(?:fr|en)(?:/|$)|.*\\..*).*)"],
};
