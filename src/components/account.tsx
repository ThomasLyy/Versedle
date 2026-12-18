"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clearLocalPlays } from "@/components/daily";
import { pushAll } from "@/components/sync";
import { VersusHistoryPanel } from "@/components/versus-history";
import { SIGN_UP_METHOD, track } from "@/lib/analytics";
import { authClient } from "@/lib/auth-client";
import { dictionaries, type Locale } from "@/lib/i18n";
import { isValidPseudo } from "@/lib/pseudo";

type Provider = "google" | "discord" | "facebook";
const PROVIDER_NAMES: Record<Provider, string> = { google: "Google", discord: "Discord", facebook: "Facebook" };

// Une seule requête par visite : la liste ne change qu'au redéploiement.
let providersPromise: Promise<Provider[]> | undefined;
const loadProviders = () =>
  (providersPromise ??= fetch("/api/accounts")
    .then((r) => (r.ok ? r.json() : { providers: [] }))
    .then((j: { providers?: Provider[] }) => j.providers ?? [])
    .catch(() => []));

/** Fournisseurs configurés ; null tant qu'on ne sait pas, [] si les comptes sont désactivés. */
export function useProviders() {
  const [providers, setProviders] = useState<Provider[] | null>(null);
  useEffect(() => {
    let live = true;
    loadProviders().then((p) => live && setProviders(p));
    return () => {
      live = false;
    };
  }, []);
  return providers;
}

/** Session du joueur ; data null si déconnecté ou comptes désactivés. */
export const useSession = () => authClient.useSession();

/** Pseudo affiché : celui choisi, avec sa casse. */
export const displayName = (user: { username?: string | null; displayUsername?: string | null }) =>
  user.displayUsername || user.username || "";

/** Pseudo proposé par défaut, tiré de l'id du compte (stable, et sans hasard au rendu serveur). */
const suggestPseudo = (id: string) => `joueur${1000 + ([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9000, 0))}`;

const field =
  "min-h-11 w-full border-b-2 border-line bg-surface px-4 py-2.5 text-sm placeholder:text-muted focus:border-brand focus:outline-none";

/** Boutons « Continuer avec … » ; rien si les comptes sont désactivés. */
export function SignInButtons({ lang, callbackURL }: { lang: Locale; callbackURL?: string }) {
  const t = dictionaries[lang];
  const providers = useProviders();
  const [error, setError] = useState("");
  if (!providers) return null;
  if (!providers.length) return <p className="text-sm text-muted">{t.accountsOff}</p>;
  async function signIn(provider: Provider) {
    setError("");
    try {
      sessionStorage.setItem(SIGN_UP_METHOD, provider);
    } catch {}
    const { error } = await authClient.signIn.social({ provider, callbackURL: callbackURL ?? location.pathname });
    if (error) setError(t.accountError);
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {providers.map((p) => (
          <button key={p} onClick={() => signIn(p)} className="btn btn-ghost">
            {t.continueWith(PROVIDER_NAMES[p])}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-wrong">
          {error}
        </p>
      )}
    </div>
  );
}

/** Lien d'en-tête : « Compte » ou le pseudo ; rien si les comptes sont désactivés. */
export function AccountButton({ lang, className }: { lang: Locale; className: string }) {
  const t = dictionaries[lang];
  const { data, isPending, error } = useSession();
  if (isPending || error) return null;
  return (
    <Link href={`/${lang}/account`} className={className}>
      {data ? displayName(data.user) || t.accountNav : t.accountNav}
    </Link>
  );
}

/** Premier pseudo choisi : c'est la fin de l'inscription, mesurée avec le service retenu au clic. */
function signedUp() {
  let method = "unknown";
  try {
    method = sessionStorage.getItem(SIGN_UP_METHOD) ?? method;
  } catch {}
  track("sign_up", { method });
}

/** Choix ou changement du pseudo. Vérifié aussi côté serveur (Better Auth + hook). */
function PseudoForm({ lang, initial, onSaved }: { lang: Locale; initial: string; onSaved?: () => void }) {
  const t = dictionaries[lang];
  const [value, setValue] = useState(initial);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const pseudo = value.normalize("NFC").trim();
    if (!isValidPseudo(pseudo)) return setMessage({ ok: false, text: t.pseudoInvalid });
    setBusy(true);
    const { error } = await authClient.updateUser({ username: pseudo, displayUsername: pseudo });
    setBusy(false);
    if (!error) {
      setMessage({ ok: true, text: t.pseudoSaved });
      onSaved?.();
    } else {
      const text =
        error.code === "USERNAME_IS_ALREADY_TAKEN" ? t.pseudoTaken : error.code?.includes("USERNAME") ? t.pseudoInvalid : t.accountError;
      setMessage({ ok: false, text });
    }
  }

  return (
    <form onSubmit={save} className="flex max-w-md flex-col gap-2">
      <label htmlFor="pseudo" className="label text-muted">
        {t.pseudoLabel}
      </label>
      <div className="flex gap-2">
        <input
          id="pseudo"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={32}
          autoComplete="nickname"
          aria-describedby="pseudo-hint pseudo-message"
          className={field}
        />
        <button disabled={busy} className="btn btn-brand shrink-0">
          {t.pseudoSave}
        </button>
      </div>
      <p id="pseudo-hint" className="text-xs text-muted">
        {t.pseudoHint}
      </p>
      <p id="pseudo-message" role="status" className={`text-sm ${message?.ok ? "text-correct" : "text-wrong"}`}>
        {message?.text}
      </p>
    </form>
  );
}

/** Page compte : connexion, pseudo, déconnexion, suppression. */
export function AccountPanel({ lang }: { lang: Locale }) {
  const t = dictionaries[lang];
  const { data, isPending, refetch } = useSession();
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState("");
  const [signOutNotice, setSignOutNotice] = useState("");

  if (isPending) return <div aria-hidden className="h-40 bg-surface" />;

  if (!data) {
    return (
      <div className="flex flex-col gap-4">
        {notice && <p role="status">{notice}</p>}
        <SignInButtons lang={lang} callbackURL={`/${lang}/account`} />
      </div>
    );
  }

  const name = displayName(data.user);
  if (!name) {
    return (
      <section className="flex flex-col gap-3 border-l-4 border-brand bg-surface p-5">
        <h2 className="headline text-3xl">{t.pseudoChoose}</h2>
        <p className="text-muted">{t.pseudoChooseText}</p>
        <PseudoForm lang={lang} initial={suggestPseudo(data.user.id)} onSaved={() => (signedUp(), refetch())} />
      </section>
    );
  }

  // Le navigateur peut avoir des parties que le compte n'a pas encore (envoi raté) : on les verse avant d'effacer,
  // et on n'efface qu'une fois déconnecté.
  async function signOut() {
    setSignOutNotice("");
    if (!(await pushAll())) return setSignOutNotice(t.signOutError);
    const { error } = await authClient.signOut();
    if (error) return setSignOutNotice(t.accountError);
    clearLocalPlays();
  }

  async function remove() {
    const { error } = await authClient.deleteUser();
    if (error) {
      setConfirming(false);
      setNotice(error.code === "SESSION_EXPIRED" ? t.deleteReauth : t.accountError);
      return;
    }
    clearLocalPlays();
    setNotice(t.deleted);
    await refetch();
  }

  return (
    <div className="flex flex-col gap-8">
      <p>
        <span className="label text-muted">{t.signedInAs}</span> <span className="headline text-3xl">{name}</span>
      </p>
      <PseudoForm lang={lang} initial={name} onSaved={() => refetch()} />
      <VersusHistoryPanel lang={lang} />
      <div className="flex flex-col gap-2">
        <button onClick={signOut} className="btn btn-ghost">
          {t.signOut}
        </button>
        {signOutNotice && (
          <p role="alert" className="text-sm text-wrong">
            {signOutNotice}
          </p>
        )}
      </div>
      <section className="flex flex-col gap-3 border-l-4 border-wrong bg-surface p-5">
        {notice && <p role="status">{notice}</p>}
        {confirming ? (
          <>
            <p>{t.deleteConfirm}</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={remove} className="btn bg-wrong text-text">
                {t.deleteYes}
              </button>
              <button onClick={() => setConfirming(false)} className="btn btn-ghost">
                {t.later}
              </button>
            </div>
          </>
        ) : (
          <button onClick={() => setConfirming(true)} className="btn btn-ghost">
            {t.deleteAccount}
          </button>
        )}
      </section>
    </div>
  );
}
