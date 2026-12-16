"use client";

// Google Analytics 4, chargé seulement après accord du visiteur (bandeau : src/components/cookie-banner.tsx).
// Sans NEXT_PUBLIC_GA_ID (développement, CI, forks) : ni bandeau, ni script.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type Consent = "granted" | "denied";

const KEY = "consent";
/** La question est reposée au bout de 6 mois (recommandation de la CNIL). */
const MAX_AGE = 182 * 24 * 3600 * 1000;

/** Choix enregistré (« granted:1765500000000 »), ou null s'il est absent, périmé ou illisible. */
export function parseConsent(raw: string | null, now = Date.now()): Consent | null {
  const [choice, at] = (raw ?? "").split(":");
  return (choice === "granted" || choice === "denied") && now - Number(at) < MAX_AGE ? choice : null;
}

// En mémoire aussi : le choix tient toute la visite même si le navigateur refuse le localStorage.
let current: Consent | "ask" | undefined;
const listeners = new Set<() => void>();

export function onConsent(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function getConsent(): Consent | "ask" {
  if (current === undefined) {
    try {
      current = parseConsent(localStorage.getItem(KEY)) ?? "ask";
    } catch {
      current = "ask";
    }
  }
  return current;
}

/** « ask » rouvre le bandeau sans toucher au choix déjà enregistré. */
export function setConsent(choice: Consent | "ask") {
  current = choice;
  if (choice !== "ask") {
    try {
      localStorage.setItem(KEY, `${choice}:${Date.now()}`);
    } catch {}
  }
  if (choice === "denied") stopAnalytics();
  listeners.forEach((listener) => listener());
}

export function startAnalytics() {
  if (!GA_ID) return;
  Object.assign(window, { [`ga-disable-${GA_ID}`]: false });
  if (window.gtag) return;

  const dataLayer = (window.dataLayer ??= []);
  window.gtag = function () {
    // eslint-disable-next-line prefer-rest-params -- gtag.js ne reconnaît que l'objet arguments, pas un tableau
    dataLayer.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  // Les changements de page sont suivis par GA4 (« mesures améliorées »). Cookie : 13 mois au plus, jamais prolongé.
  window.gtag("config", GA_ID, {
    cookie_expires: 395 * 24 * 3600,
    cookie_update: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(script);
}

/** Accord refusé ou retiré : plus aucun envoi, et les cookies déjà posés sont effacés. */
function stopAnalytics() {
  Object.assign(window, { [`ga-disable-${GA_ID}`]: true });
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!name.startsWith("_ga")) continue;
    for (const domain of ["", `; domain=${location.hostname}`]) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  }
}

// Chaque paramètre a sa dimension personnalisée dans GA4 (portée événement), sauf method, reconnu d'office avec sign_up.
// Tout nouvel événement est à décrire aussi dans la page Confidentialité (src/lib/pages.ts).
type Events = {
  puzzle_start: Puzzle;
  puzzle_win: Puzzle;
  puzzle_reveal: Puzzle;
  puzzle_share: Puzzle;
  sign_up: { method: string };
  versus_create: { universes: number; best_of: number };
  versus_join: Record<string, never>;
  versus_end: { result: "win" | "loss" };
  achievement_unlock: { achievement: string };
};
type Puzzle = { universe: string; attempts: number; mode: "daily" | "archive" };

/** Événement mesuré. Sans effet tant que le visiteur n'a pas accepté. */
export function track<E extends keyof Events>(event: E, params: Events[E]) {
  window.gtag?.("event", event, params);
}

/** Service choisi au clic « Continuer avec … », relu au retour pour sign_up (la connexion quitte le site entre les deux). */
export const SIGN_UP_METHOD = "sign-up-method";
