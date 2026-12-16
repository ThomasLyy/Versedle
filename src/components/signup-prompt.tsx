"use client";

import { useEffect, useState } from "react";
import { SignInButtons, useProviders, useSession } from "@/components/account";
import { todayKey } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

const KEY = "signup-prompt:last";
const lastShown = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return todayKey(); // stockage refusé : on ne harcèle pas
  }
};

/** Invitation à créer un compte, dans le panneau de victoire : au plus une fois par jour, jamais si connecté.
 * Rendue seulement dans le plateau, qui n'existe que dans le navigateur : localStorage est lisible ici. */
export function SignupPrompt({ lang }: { lang: Locale }) {
  const t = dictionaries[lang];
  const [eligible] = useState(() => lastShown() !== todayKey());
  const [closed, setClosed] = useState(false);
  const { data, isPending, error } = useSession();
  const providers = useProviders();
  const visible = eligible && !closed && !isPending && !error && !data && !!providers?.length;

  useEffect(() => {
    if (!visible) return;
    try {
      localStorage.setItem(KEY, todayKey());
    } catch {}
  }, [visible]);

  if (!visible) return null;
  return (
    <aside className="flex w-full max-w-sm flex-col gap-3 border-l-4 border-brand bg-surface-2 px-4 py-4 text-left">
      <h2 className="headline text-2xl">{t.promptTitle}</h2>
      <p className="text-sm text-muted">{t.promptText}</p>
      <SignInButtons lang={lang} />
      <button onClick={() => setClosed(true)} className="label flex min-h-11 w-fit items-center text-muted hover:text-text">
        {t.later}
      </button>
    </aside>
  );
}
