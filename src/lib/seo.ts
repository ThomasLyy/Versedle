import type { Locale } from "./i18n";

/** URL canonique et hreflang d'une page. `path` : sans la langue ("/naruto"), vide pour l'accueil.
 * x-default : l'URL sans langue, que src/proxy.ts redirige selon le navigateur. */
export const alternates = (lang: Locale, path = "") => ({
  canonical: `/${lang}${path}`,
  languages: { fr: `/fr${path}`, en: `/en${path}`, "x-default": path || "/" },
});
