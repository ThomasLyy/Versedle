"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { GA_ID, getConsent, onConsent, setConsent, startAnalytics } from "@/lib/analytics";
import { dictionaries, type Locale } from "@/lib/i18n";

/** Demande l'accord avant toute mesure d'audience. Refuser est aussi simple qu'accepter (CNIL) : mêmes boutons, même niveau. */
export function CookieBanner({ lang }: { lang: Locale }) {
  const t = dictionaries[lang];
  const consent = useSyncExternalStore(onConsent, getConsent, () => null);
  useEffect(() => {
    if (consent === "granted") startAnalytics();
  }, [consent]);
  if (!GA_ID || consent !== "ask") return null;

  return (
    <section aria-label={t.cookies} className="fixed inset-x-0 bottom-0 z-30 border-t-4 border-brand bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-4">
        <p className="max-w-2xl text-sm text-muted">
          {t.cookiesText}{" "}
          <Link href={`/${lang}/privacy`} className="text-text underline underline-offset-2 hover:text-brand">
            {t.learnMore}
          </Link>
        </p>
        <div className="flex gap-3">
          <button type="button" onClick={() => setConsent("denied")} className="btn btn-ghost">
            {t.refuse}
          </button>
          <button type="button" onClick={() => setConsent("granted")} className="btn btn-ghost">
            {t.accept}
          </button>
        </div>
      </div>
    </section>
  );
}

/** Lien du pied de page : rouvre le bandeau pour changer d'avis. */
export function CookieSettings({ lang }: { lang: Locale }) {
  if (!GA_ID) return null;
  return (
    <button type="button" onClick={() => setConsent("ask")} className="flex min-h-11 cursor-pointer items-center transition hover:text-text">
      {dictionaries[lang].cookies}
    </button>
  );
}
