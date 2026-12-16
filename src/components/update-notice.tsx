"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GA_ID, getConsent, onConsent } from "@/lib/analytics";
import { dictionaries, type Locale } from "@/lib/i18n";

const KEY = "updates:seen";
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => (listeners.add(listener), () => void listeners.delete(listener));

function read(): { seen: string | null; played: boolean } {
  try {
    return { seen: localStorage.getItem(KEY), played: Object.keys(localStorage).some((k) => k.startsWith("play:")) };
  } catch {
    return { seen: null, played: false };
  }
}

function markSeen(id: string) {
  try {
    localStorage.setItem(KEY, id);
  } catch {}
  listeners.forEach((listener) => listener());
}

/** Annonce une fois la dernière entrée des Nouveautés. Jamais à la première visite : rien à rattraper. */
export function UpdateNotice({ id, title, lang }: { id: string; title: string; lang: Locale }) {
  const t = dictionaries[lang];
  const pathname = usePathname();
  const onUpdates = pathname.endsWith("/updates");
  // Joueur déjà venu (choix enregistré, ou parties jouées) qui n'a pas vu cette entrée.
  const pending = useSyncExternalStore(
    subscribe,
    () => {
      const { seen, played } = read();
      return seen !== id && (seen !== null || played);
    },
    () => false,
  );
  const consent = useSyncExternalStore(onConsent, getConsent, () => null);

  useEffect(() => {
    const { seen, played } = read();
    // Nouveau visiteur : il découvre tout d'un coup, l'entrée actuelle compte comme vue.
    if (seen === null && !played) markSeen(id);
    else if (onUpdates && seen !== id) markSeen(id);
  }, [id, onUpdates]);

  // Le bandeau cookies passe d'abord : deux encarts en bas d'écran se gêneraient.
  if (!pending || onUpdates || (GA_ID && consent !== "granted" && consent !== "denied")) return null;

  return (
    <aside
      aria-label={t.updateNotice}
      className="fixed inset-x-4 bottom-4 z-30 flex flex-col gap-3 border-l-4 border-brand bg-surface-2 p-4 shadow-2xl shadow-black/60 sm:left-auto sm:max-w-sm"
    >
      <p className="label text-brand">{t.updateNotice}</p>
      <p className="headline text-2xl">{title}</p>
      <div className="flex flex-wrap gap-3">
        <Link href={`/${lang}/updates`} onClick={() => markSeen(id)} className="btn btn-brand">
          {t.updateSee}
        </Link>
        <button type="button" onClick={() => markSeen(id)} className="btn btn-ghost">
          {t.updateSkip}
        </button>
      </div>
    </aside>
  );
}
