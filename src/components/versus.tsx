"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { displayName, useSession } from "@/components/account";
import { localVersus, saveVersusResult } from "@/components/daily";
import { GenPicker } from "@/components/gen-picker";
import { Avatar, GuessRows, VERDICT_STYLE } from "@/components/guess-rows";
import { normalize, suggest, type Game } from "@/lib/game";
import { limitGame } from "@/lib/gen";
import { track } from "@/lib/analytics";
import { dictionaries, type Locale } from "@/lib/i18n";
import { isValidPseudo } from "@/lib/pseudo";
import { ATTEMPT_MS, BEST_OF, MAX_RACERS, MAX_UNIVERSES, RACE_POINTS, RACE_ROUNDS, defaultPseudo, triesLeftLimit, type Seat } from "@/lib/versus";
import type { RoundView, VersusState } from "@/lib/versus-db";

export type UniverseCard = { slug: string; title: string; accent: string; image?: string; gens?: boolean };

const field =
  "min-h-11 w-full border-b-2 border-line bg-surface px-4 py-2.5 text-sm placeholder:text-muted focus:border-brand focus:outline-none";
const PSEUDO_KEY = "versus:pseudo";

const noSubscribe = () => () => {};
function rememberedPseudo() {
  try {
    return localStorage.getItem(PSEUDO_KEY) ?? "";
  } catch {
    return "";
  }
}
function rememberPseudo(p: string) {
  try {
    localStorage.setItem(PSEUDO_KEY, p);
  } catch {}
}

/** Pseudo par défaut : celui du compte, sinon le dernier utilisé en versus. */
function usePseudo(): [string, (p: string) => void] {
  const { data } = useSession();
  const [typed, setTyped] = useState<string | null>(null);
  // Lu après l'hydratation (la page est prérendue sans localStorage).
  const stored = useSyncExternalStore(noSubscribe, rememberedPseudo, () => "");
  return [defaultPseudo(typed, data && displayName(data.user), stored), setTyped];
}

/** Création d'un salon : 1 à 5 univers, duel (Best of, règle d'égalité) ou course (nombre de manches), pseudo. */
export function VersusLobby({ universes, lang }: { universes: UniverseCard[]; lang: Locale }) {
  const t = dictionaries[lang];
  const router = useRouter();
  const [chosen, setChosen] = useState<string[]>([]);
  const [race, setRace] = useState(false);
  const [bestOf, setBestOf] = useState(5);
  const [drawOnTie, setDrawOnTie] = useState(true);
  const [gen, setGen] = useState<number>();
  const [pseudo, setPseudo] = usePseudo();
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const q = normalize(query);
  const withGens = universes.find((u) => u.gens && chosen.includes(u.slug));
  const shown = universes.filter((u) => !q || normalize(u.title).includes(q));

  function toggle(slug: string) {
    setChosen((c) => (c.includes(slug) ? c.filter((s) => s !== slug) : c.length < MAX_UNIVERSES ? [...c, slug] : c));
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const p = pseudo.normalize("NFC").trim();
    if (!chosen.length) return setError(t.versusCreateError);
    if (!isValidPseudo(p)) return setError(t.pseudoInvalid);
    setBusy(true);
    setError("");
    const r = await fetch("/api/versus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slugs: chosen, race, bestOf, drawOnTie, pseudo: p, ...(withGens && gen && { gen }) }),
    }).catch(() => null);
    if (!r?.ok) {
      setBusy(false);
      return setError(r?.status === 404 ? t.versusOff : t.versusCreateError);
    }
    rememberPseudo(p);
    track("versus_create", { universes: chosen.length, best_of: race ? 0 : bestOf }); // 0 : course
    const { code } = (await r.json()) as { code: string };
    router.push(`/${lang}/versus/${code}`);
  }

  return (
    <form onSubmit={create} className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="label mb-2 text-muted">{t.versusUniverses(chosen.length, MAX_UNIVERSES)}</legend>
        <p className="text-sm text-muted">{t.versusUniversesHint}</p>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.search}
          className={`${field} max-w-xs`}
        />
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((u) => {
            const on = chosen.includes(u.slug);
            const full = !on && chosen.length >= MAX_UNIVERSES;
            return (
              <li key={u.slug} style={{ "--accent": u.accent } as React.CSSProperties}>
                <label
                  className={`flex min-h-14 cursor-pointer items-center gap-3 border-l-4 p-2 transition ${
                    on ? "border-accent bg-accent/15" : "border-transparent bg-surface hover:bg-surface-2"
                  } ${full ? "opacity-50" : ""} has-focus-visible:ring-2 has-focus-visible:ring-brand`}
                >
                  <input type="checkbox" checked={on} disabled={full} onChange={() => toggle(u.slug)} className="sr-only" />
                  {/* eslint-disable-next-line @next/next/no-img-element -- portrait local de 160 px */}
                  {u.image && <img src={u.image} alt="" width={40} height={40} className="size-10 shrink-0 object-cover" />}
                  <span className="text-sm font-semibold leading-tight">{u.title}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
      {withGens && (
        <div style={{ "--accent": withGens.accent } as React.CSSProperties}>
          <GenPicker value={gen} onChange={setGen} lang={lang} hint={t.versusGenHint(withGens.title)} />
        </div>
      )}
      <fieldset className="flex flex-col gap-2">
        <legend className="label mb-2 text-muted">{t.versusMode}</legend>
        <div className="flex flex-wrap gap-2">
          {[false, true].map((mode) => (
            <label key={String(mode)} className="chip cursor-pointer has-checked:bg-brand has-checked:text-ink">
              <input
                type="radio"
                name="race"
                checked={race === mode}
                onChange={() => {
                  setRace(mode);
                  setBestOf(5); // seule longueur par défaut commune aux deux modes
                }}
                className="sr-only"
              />
              {mode ? t.versusModeRace(MAX_RACERS) : t.versusModeDuel}
            </label>
          ))}
        </div>
        {race && <p className="max-w-prose text-sm text-muted">{t.versusModeRaceHint(RACE_POINTS.join(", "))}</p>}
        <p className="max-w-prose text-sm text-muted">{t.versusClockHint(ATTEMPT_MS / 1000)}</p>
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="label mb-2 text-muted">{race ? t.versusRounds : t.versusBestOf}</legend>
        <div className="flex flex-wrap gap-2">
          {(race ? RACE_ROUNDS : BEST_OF).map((n) => (
            <label key={n} className="chip cursor-pointer has-checked:bg-brand has-checked:text-ink">
              <input type="radio" name="bestOf" checked={bestOf === n} onChange={() => setBestOf(n)} className="sr-only" />
              {race ? t.versusRoundsValue(n) : t.versusBestOfValue(n)}
            </label>
          ))}
        </div>
      </fieldset>
      {!race && (
        <fieldset className="flex flex-col gap-2">
          <legend className="label mb-2 text-muted">{t.versusTie}</legend>
          <div className="flex flex-wrap gap-2">
            {([true, false] as const).map((draw) => (
              <label key={String(draw)} className="chip cursor-pointer has-checked:bg-brand has-checked:text-ink">
                <input type="radio" name="drawOnTie" checked={drawOnTie === draw} onChange={() => setDrawOnTie(draw)} className="sr-only" />
                {draw ? t.versusTieDraw : t.versusTieFastest}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex max-w-md flex-col gap-2">
        <label htmlFor="vs-pseudo" className="label text-muted">
          {t.pseudoLabel}
        </label>
        <input id="vs-pseudo" value={pseudo} onChange={(e) => setPseudo(e.target.value)} maxLength={32} className={field} />
        <p className="text-xs text-muted">{t.pseudoHint}</p>
      </div>
      <div className="flex flex-col gap-2">
        <button disabled={busy} className="btn btn-brand">
          {t.versusCreate}
        </button>
        <p role="alert" className="min-h-5 text-sm text-wrong">
          {error}
        </p>
      </div>
    </form>
  );
}

/** Fiches d'un univers, chargées à la demande (le versus peut en mêler 5). */
const gameCache = new Map<string, Promise<Game | null>>();
function useGame(slug: string | undefined, lang: Locale) {
  const [game, setGame] = useState<Game | null>(null);
  useEffect(() => {
    if (!slug) return;
    const key = `${slug}:${lang}`;
    if (!gameCache.has(key)) {
      gameCache.set(
        key,
        fetch(`/api/characters?game=${slug}&lang=${lang}`)
          .then((r) => (r.ok ? (r.json() as Promise<Game>) : null))
          .catch(() => {
            gameCache.delete(key);
            return null;
          }),
      );
    }
    let live = true;
    gameCache.get(key)!.then((g) => live && setGame(g));
    return () => {
      live = false;
    };
  }, [slug, lang]);
  return game?.slug === slug ? game : null;
}


type Load = { state: VersusState } | { error: "not-found" | "network" } | null;

/** Ni geste du joueur ni nouveauté dans le salon depuis ce délai : on cesse d'interroger le serveur, jusqu'au prochain geste.
 * Un onglet oublié garderait sinon le conteneur et la base éveillés, donc facturés, des nuits entières. */
const IDLE_MS = 15 * 60_000;

/** Salon : attente, manches en direct (interrogation chaque seconde), fin et revanche. */
export function VersusRoom({ code, lang, universes }: { code: string; lang: Locale; universes: UniverseCard[] }) {
  const t = dictionaries[lang];
  const [load, setLoad] = useState<Load>(null);
  const [clockOffset, setClockOffset] = useState(0); // heure serveur − heure locale
  const [now, setNow] = useState(() => Date.now());

  const refresh = useCallback(async () => {
    const r = await fetch(`/api/versus/${code}?lang=${lang}`, { cache: "no-store" }).catch(() => null);
    if (!r) return setLoad((l) => (l && "state" in l ? l : { error: "network" }));
    if (r.status === 404) return setLoad({ error: "not-found" });
    if (!r.ok) return;
    const state = (await r.json()) as VersusState;
    setClockOffset(Date.parse(state.now) - Date.now());
    setLoad({ state });
  }, [code, lang]);

  const state = load && "state" in load ? load.state : null;
  const finished = state?.status === "finished";
  const gone = !!load && "error" in load && load.error === "not-found";
  // Partie finie : on ralentit (5 s) jusqu'à voir la revanche de l'adversaire, puis on s'arrête.
  const every = gone || (finished && state?.rematch) ? 0 : finished ? 5000 : 1000;

  const active = useRef(0); // dernier geste ou dernière nouveauté
  // Pas le numéro de manche : le chrono en enchaîne seul, deux onglets oubliés interrogeraient le serveur sans fin.
  const news = state && [state.status, state.players.length, ...(state.round?.attempts ?? [])].join();
  useEffect(() => {
    active.current = Date.now();
  }, [news]);
  useEffect(() => {
    const events = ["pointermove", "pointerdown", "keydown", "visibilitychange"];
    const wake = () => {
      const slept = Date.now() - active.current >= IDLE_MS;
      active.current = Date.now();
      if (slept) refresh();
    };
    events.forEach((e) => document.addEventListener(e, wake));
    return () => events.forEach((e) => document.removeEventListener(e, wake));
  }, [refresh]);

  useEffect(() => {
    let live = true;
    const tick = () => live && Date.now() - active.current < IDLE_MS && refresh();
    tick();
    // Toutes les secondes, même onglet caché : c'est aussi le signe de vie (60 s sans nouvelle = partie perdue).
    const id = every ? setInterval(tick, every) : undefined;
    const clock = setInterval(() => setNow(Date.now()), 250);
    return () => {
      live = false;
      clearInterval(id);
      clearInterval(clock);
    };
  }, [refresh, every]);

  useEffect(() => {
    if (!finished || !state || state.seat === null || state.winner === null) return;
    const won = state.winner === state.seat;
    // Mesuré une seule fois par salon : le résultat n'est enregistré qu'au premier passage.
    if (!localVersus().some((v) => v.code === state.code)) track("versus_end", { result: won ? "win" : "loss" });
    saveVersusResult({ code: state.code, won });
  }, [finished, state]);

  if (!load) return <div aria-hidden className="h-96 bg-surface" />;
  if ("error" in load) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="alert">{load.error === "not-found" ? t.versusNotFound : t.versusError}</p>
        <Link href={`/${lang}/versus`} className="btn btn-brand">
          {t.versusNew}
        </Link>
      </div>
    );
  }
  const s = load.state;
  const title = (slug: string) => universes.find((u) => u.slug === slug)?.title ?? slug;
  // Palier du salon à côté de l'univers concerné.
  const setting = (slug: string) => (s.gen && universes.find((u) => u.slug === slug)?.gens ? `${title(slug)} (${t.genRange(s.gen)})` : title(slug));
  const serverNow = now + clockOffset;

  if (s.seat === null) {
    if (s.status === "waiting") return <JoinForm code={code} lang={lang} host={s.players[0]?.pseudo ?? ""} onJoined={refresh} />;
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="alert">{t.versusFull}</p>
        <Link href={`/${lang}/versus`} className="btn btn-brand">
          {t.versusNew}
        </Link>
      </div>
    );
  }

  // Pendant la partie, la saisie et « Prêt » d'abord : à 8, le classement les repousserait sous l'écran d'un téléphone.
  const live = s.status === "playing";
  const board = s.race && <RaceBoard state={s} lang={lang} serverNow={serverNow} />;

  return (
    <div className="flex flex-col gap-6">
      {!s.race ? <Scoreboard state={s} lang={lang} /> : !live && board}
      <p className="text-sm text-muted">
        {[...s.slugs.map(setting), s.race ? t.versusRoundsValue(s.bestOf) : t.versusTieRule(s.drawOnTie), t.versusClockRule(ATTEMPT_MS / 1000)].join(" · ")}
      </p>
      {s.status === "waiting" ? (
        <>
          {s.race && <RaceStart state={s} lang={lang} onChange={refresh} />}
          <Invite code={code} lang={lang} race={s.race} />
        </>
      ) : s.status === "finished" ? (
        <Finished state={s} lang={lang} title={title} />
      ) : (
        <Playing key={s.round?.n} state={s} lang={lang} serverNow={serverNow} title={title} onChange={refresh} />
      )}
      {live && board}
    </div>
  );
}

function Scoreboard({ state, lang }: { state: VersusState; lang: Locale }) {
  const t = dictionaries[lang];
  const me = state.seat ?? 0;
  const order = [me, me === 0 ? 1 : 0] as const;
  return (
    <div className="flex items-center justify-between gap-4 border-l-8 border-brand bg-surface px-5 py-4">
      {order.map((seat, i) => {
        const p = state.players[seat];
        return (
          <div key={seat} className={`flex min-w-0 flex-col ${i === 1 ? "items-end text-right" : ""}`}>
            <span dir="auto" className="truncate font-semibold">
              {p?.pseudo ?? "…"}
              {p && !p.online && state.status === "playing" && <span className="text-xs text-muted"> ({t.versusOffline})</span>}
            </span>
            <span className="headline text-5xl tabular-nums">{state.wins[seat]}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Essais, issue et points d'un joueur de course dans une manche. */
function outcomeOf(round: RoundView, seat: Seat, lang: Locale) {
  const t = dictionaries[lang];
  const n = round.attempts[seat];
  if (round.timedOut[seat]) return t.versusSideTimedOut(n);
  if (round.gaveUp[seat]) return t.versusSideGaveUp(n);
  if (round.found[seat]) return t.versusSideFound(n);
  return round.ended ? t.versusSideMissed(n) : t.attempts(n);
}

/** Course : classement général, et où en est chacun dans la manche (ou ce que la dernière lui a rapporté). */
function RaceBoard({ state, lang, serverNow }: { state: VersusState; lang: Locale; serverNow: number }) {
  const t = dictionaries[lang];
  const current = state.round;
  // Pendant le récap ou à la fin : la dernière manche finie.
  const round = current && (current.ended || (state.status === "playing" && Date.parse(current.startsAt) <= serverNow)) ? current : state.last;
  return (
    <table className="w-full border-l-8 border-brand bg-surface text-left">
      <caption className="label mb-2 text-left text-muted">
        {state.status === "waiting" ? t.versusRacePlayers(state.players.length, MAX_RACERS) : t.versusRaceStandings}
      </caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">{t.versusRacePlace}</th>
          <th scope="col">{t.versusRacePlayer}</th>
          <th scope="col">{t.versusRaceStatus}</th>
          <th scope="col">{t.versusRacePoints}</th>
        </tr>
      </thead>
      <tbody>
        {state.standings?.map(({ seat, points }, i) => {
          const p = state.players[seat];
          const gain = round?.ranking && (RACE_POINTS[round.ranking.indexOf(seat)] ?? 0);
          return (
            <tr key={seat} className={`border-b border-line last:border-0 ${seat === state.seat ? "bg-brand/15" : ""}`}>
              <td className="headline w-10 py-2 pl-4 text-2xl tabular-nums">{i + 1}</td>
              <td className="w-2/5 max-w-0 truncate px-2 py-2 font-semibold">
                <span dir="auto">{p.pseudo}</span>
                {seat === state.seat && <span className="text-xs text-muted"> ({t.versusYou})</span>}
                {!p.online && <span className="text-xs text-muted"> ({t.versusOffline})</span>}
              </td>
              <td className={`px-2 py-2 text-sm ${round?.found[seat] ? "font-semibold" : "text-muted"}`}>{round && outcomeOf(round, seat, lang)}</td>
              <td className="whitespace-nowrap py-2 pr-4 text-right">
                {gain !== undefined && <span className="mr-2 text-sm text-muted tabular-nums">+{gain}</span>}
                <span className="headline text-2xl tabular-nums">{points}</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function RaceStart({ state, lang, onChange }: { state: VersusState; lang: Locale; onChange: () => void }) {
  const t = dictionaries[lang];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (state.seat !== state.host) return <p role="status" className="text-muted">{t.versusRaceWaitHost(state.players[state.host ?? 0].pseudo)}</p>;
  async function start() {
    setBusy(true);
    const r = await fetch(`/api/versus/${state.code}/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang }),
    }).catch(() => null);
    setBusy(false);
    setError(r?.ok ? "" : t.versusError);
    onChange();
  }
  const alone = state.players.length < 2;
  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" disabled={busy || alone} onClick={start} className="btn btn-brand">
        {t.versusRaceStart}
      </button>
      {alone && <p className="text-sm text-muted">{t.versusRaceAlone}</p>}
      <p role="alert" className="text-sm text-wrong">
        {error}
      </p>
    </div>
  );
}

const secondsLeft = (round: RoundView, seat: Seat, serverNow: number) =>
  Math.min(ATTEMPT_MS / 1000, Math.max(0, Math.ceil((Date.parse(round.deadlines[seat]) - serverNow) / 1000)));

/** Chrono de l'essai en cours ; c'est le serveur qui décide de la fin. */
function AttemptClock({ left, lang }: { left: number; lang: Locale }) {
  const t = dictionaries[lang];
  const hurry = left <= 10;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className="label text-muted">{t.versusClock}</span>
        <span role="timer" className={`headline text-3xl tabular-nums ${hurry ? "text-rose-300" : ""}`}>
          {t.versusSeconds(left)}
        </span>
      </div>
      <div aria-hidden className="h-1.5 bg-surface-2">
        <div className={`h-full transition-[width] duration-300 ease-linear motion-reduce:transition-none ${hurry ? "bg-rose-300" : "bg-brand"}`} style={{ width: `${(left * 100_000) / ATTEMPT_MS}%` }} />
      </div>
      <p role="status" className="min-h-5 text-sm text-rose-300">
        {hurry && t.versusClockHurry}
      </p>
    </div>
  );
}

function Invite({ code, lang, race }: { code: string; lang: Locale; race: boolean }) {
  const t = dictionaries[lang];
  const [copied, setCopied] = useState(false);
  const url = typeof location === "undefined" ? "" : `${location.origin}/${lang}/versus/${code}`;
  return (
    <section className="flex flex-col gap-3 bg-surface p-5">
      <h2 className="headline text-3xl">{race ? t.versusRaceWaiting : t.versusWaiting}…</h2>
      <p className="text-muted">{race ? t.versusRaceInvite : t.versusInvite}</p>
      <input readOnly value={url} onFocus={(e) => e.target.select()} aria-label={race ? t.versusRaceInvite : t.versusInvite} className={field} />
      <button
        type="button"
        className="btn btn-brand"
        onClick={async () => {
          try {
            if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ url });
            else await navigator.clipboard.writeText(url);
            setCopied(true);
          } catch {}
        }}
      >
        {copied ? t.copied : t.versusCopy}
      </button>
    </section>
  );
}

function JoinForm({ code, lang, host, onJoined }: { code: string; lang: Locale; host: string; onJoined: () => void }) {
  const t = dictionaries[lang];
  const [pseudo, setPseudo] = usePseudo();
  const [error, setError] = useState("");
  async function join(e: React.FormEvent) {
    e.preventDefault();
    const p = pseudo.normalize("NFC").trim();
    if (!isValidPseudo(p)) return setError(t.pseudoInvalid);
    const r = await fetch(`/api/versus/${code}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pseudo: p, lang }),
    }).catch(() => null);
    if (!r?.ok) return setError(r?.status === 409 ? t.versusFull : t.versusError);
    rememberPseudo(p);
    track("versus_join", {});
    onJoined();
  }
  return (
    <form onSubmit={join} className="flex max-w-md flex-col gap-3 bg-surface p-5">
      <h2 dir="auto" className="headline text-3xl">
        {t.versusJoinTitle(host)}
      </h2>
      <label htmlFor="join-pseudo" className="label text-muted">
        {t.pseudoLabel}
      </label>
      <input id="join-pseudo" value={pseudo} onChange={(e) => setPseudo(e.target.value)} maxLength={32} className={field} />
      <p className="text-xs text-muted">{t.pseudoHint}</p>
      <button className="btn btn-brand">{t.versusJoin}</button>
      <p role="alert" className="min-h-5 text-sm text-wrong">
        {error}
      </p>
    </form>
  );
}

/** Résultat d'une manche finie : la réponse et le gagnant. */
function RoundSummary({ round, state, lang, game }: { round: RoundView; state: VersusState; lang: Locale; game: Game | null }) {
  const t = dictionaries[lang];
  const answer = game?.characters.find((c) => c.id === round.answer);
  return (
    <section role="status" className="flex items-center gap-4 border-t-8 border-brand bg-surface p-5">
      {answer && <Avatar character={answer} size={72} />}
      <div className="flex flex-col gap-1">
        <p className="headline text-2xl">{round.winner === null ? (state.race ? t.versusRaceNobody : t.versusRoundDraw) : t.versusRoundWon(state.players[round.winner]?.pseudo ?? "")}</p>
        {answer && <p className="text-muted">{t.versusAnswer(answer.name)}</p>}
      </div>
    </section>
  );
}

/** Récap d'une manche finie : qui l'emporte, puis les essais des deux joueurs, persos compris (course : les
 * siens seulement, le classement dit le reste). */
function RoundRecap({ round, state, lang, game }: { round: RoundView; state: VersusState; lang: Locale; game: Game | null }) {
  const me = state.seat ?? 0;
  const indexById = useMemo(() => new Map(game?.characters.map((c, i) => [c.id, i]) ?? []), [game]);
  const sides: [Seat, RoundView["mine"] | RoundView["theirs"]][] = [
    [me, round.mine],
    ...(state.race ? [] : [[me === 0 ? 1 : 0, round.theirs] as [Seat, RoundView["theirs"]]]),
  ];
  return (
    <div className="flex flex-col gap-4">
      <RoundSummary round={round} state={state} lang={lang} game={game} />
      {game &&
        sides.map(([seat, rows]) => {
          return (
            <section key={seat} className="flex flex-col gap-2">
              <h3 className="label text-muted">
                <span dir="auto">{state.players[seat]?.pseudo}</span> · {outcomeOf(round, seat, lang)}
              </h3>
              <GuessRows
                game={game}
                lang={lang}
                rows={rows.flatMap((r) => (r.id && indexById.has(r.id) ? [{ index: indexById.get(r.id)!, verdicts: r.verdicts }] : []))}
                highlight={round.answer === undefined ? undefined : indexById.get(round.answer)}
              />
            </section>
          );
        })}
    </div>
  );
}

/** Couleurs des essais de l'adversaire, sans ses persos. */
function OpponentRows({ rows, left, lang }: { rows: RoundView["theirs"]; left?: number; lang: Locale }) {
  const t = dictionaries[lang];
  return (
    <section className="flex flex-col gap-2">
      <h3 className="label text-muted">
        {t.versusOpponent} · {t.attempts(rows.length)}
        {left !== undefined && <span className="tabular-nums"> · {t.versusSeconds(left)}</span>}
      </h3>
      <ul className="flex flex-col gap-1">
        {[...rows].reverse().map((r, i) => (
          <li key={rows.length - i} className="flex gap-1" aria-label={r.verdicts.map((v) => t.verdict[v]).join(", ")}>
            {r.verdicts.map((v, j) => (
              <span key={j} aria-hidden className={`h-4 w-6 ${VERDICT_STYLE[v]}`} />
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Playing({
  state,
  lang,
  serverNow,
  title,
  onChange,
}: {
  state: VersusState;
  lang: Locale;
  serverNow: number;
  title: (slug: string) => string;
  onChange: () => void;
}) {
  const t = dictionaries[lang];
  const round = state.round!;
  const full = useGame(round.slug, lang);
  const game = useMemo(() => full && limitGame(full, state.gen), [full, state.gen]);
  const lastGame = useGame(state.last?.slug, lang);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const startsIn = Math.ceil((Date.parse(round.startsAt) - serverNow) / 1000);
  const me = state.seat!;
  const them: Seat = me === 0 ? 1 : 0;
  const opponent = state.players[them]?.pseudo ?? "";
  const done = round.ended || round.gaveUp[me] || round.found[me];
  // L'un a trouvé : essais auxquels l'autre a encore droit (même nombre, ou un de moins si le plus rapide gagne).
  const leftFor = (seat: Seat) => Math.max(0, triesLeftLimit(round.found[me] ? round.mine.length : round.theirs.length, state.drawOnTie) - (seat === me ? round.mine.length : round.theirs.length));

  // Manche finie pour moi, pas pour les autres.
  const waitText = () => {
    if (round.timedOut[me]) return t.versusTimedOut;
    if (state.race) return round.found[me] ? t.versusRaceFoundWait(round.mine.length) : t.versusRaceGaveUpWait;
    if (round.found[me] && !round.ended) return t.versusYouFound(round.mine.length, opponent, leftFor(them));
    return round.gaveUp[me] && !round.found[me] ? t.versusGaveUpWait : t.versusFoundWait;
  };

  const indexById = useMemo(() => new Map(game?.characters.map((c, i) => [c.id, i]) ?? []), [game]);
  const indexByName = useMemo(() => new Map(game?.characters.map((c, i) => [normalize(c.name), i]) ?? []), [game]);
  const tried = new Set(round.mine.map((r) => r.id));
  const remaining = game ? game.characters.filter((c) => !tried.has(c.id)).map((c) => c.name) : [];
  const suggestions = open ? suggest(remaining, input, 8) : [];

  async function post(path: string, body: object) {
    setPending(true);
    setError("");
    const r = await fetch(`/api/versus/${state.code}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, n: round.n, lang }),
    }).catch(() => null);
    setPending(false);
    if (!r?.ok) setError(t.versusError);
    onChange();
    return !!r?.ok;
  }

  async function guess(name: string) {
    if (pending || !game) return;
    const i = indexByName.get(normalize(name));
    if (i === undefined) return setError(t.unknown);
    if (tried.has(game.characters[i].id)) return setError(t.already);
    setInput("");
    if (!(await post("guess", { guess: game.characters[i].id }))) setInput(name);
    inputRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-6">
      {state.last && startsIn > 0 && <RoundRecap round={state.last} state={state} lang={lang} game={lastGame} />}
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="headline text-3xl">{title(round.slug)}</h2>
        <span className="label text-muted">{state.race ? t.versusRaceRound(round.n, state.bestOf) : t.versusRound(round.n, state.bestOf)}</span>
      </header>
      {startsIn > 0 ? (
        <div role="status" className="flex flex-wrap items-center gap-4">
          <p className="headline text-4xl tabular-nums">{t.versusStartsIn(startsIn)}</p>
          {/* Récap entre deux manches : la suite démarre quand tous sont prêts (30 s au plus). */}
          {state.last &&
            (!round.ready[me] ? (
              <button type="button" disabled={pending} onClick={() => post("ready", {})} className="btn btn-brand">
                {t.versusReady}
              </button>
            ) : (
              (state.race || !round.ready[them]) && <p className="text-muted">{state.race ? t.versusRaceReadyWait : t.versusReadyWait(opponent)}</p>
            ))}
        </div>
      ) : !game ? (
        <div aria-hidden className="h-16 bg-surface" />
      ) : done ? (
        <p role="status" className="bg-surface px-5 py-4">
          {waitText()}
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            guess(suggestions[0] ?? input);
          }}
          className="flex flex-col gap-2"
        >
          <AttemptClock left={secondsLeft(round, me, serverNow)} lang={lang} />
          {!state.race && round.found[them] && (
            <p role="status" className="border-l-4 border-brand bg-surface px-5 py-3">
              {t.versusTheyFound(opponent, round.theirs.length, leftFor(me), state.drawOnTie)}
            </p>
          )}
          <div className="relative flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setOpen(false)}
              placeholder={t.placeholder}
              aria-label={t.typeName}
              autoComplete="off"
              className="h-14 w-full border-b-4 border-line bg-surface px-5 text-lg font-medium placeholder:text-muted/70 focus:border-brand focus:outline-none"
            />
            <button disabled={pending} className="btn btn-brand min-h-14">
              {t.submit}
            </button>
            {suggestions.length > 0 && (
              <ul className="absolute top-full z-20 mt-1 w-full border-t-4 border-brand bg-surface-2 p-1 shadow-2xl shadow-black/60">
                {suggestions.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        guess(name);
                      }}
                      className="flex w-full items-center gap-3 px-3 py-1.5 text-left hover:bg-brand/15"
                    >
                      <Avatar character={game.characters[indexByName.get(normalize(name))!]} size={36} />
                      <span className="font-semibold">{name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="min-h-5 text-sm text-rose-300" aria-live="polite">
            {error}
          </p>
          <button type="button" disabled={pending} onClick={() => post("give-up", {})} className="btn btn-ghost self-start">
            {t.versusGiveUp}
          </button>
        </form>
      )}
      {startsIn <= 0 && !state.race && (
        <OpponentRows
          rows={round.theirs}
          left={round.ended || round.found[them] || round.gaveUp[them] ? undefined : secondsLeft(round, them, serverNow)}
          lang={lang}
        />
      )}
      {game && (
        <GuessRows
          game={game}
          lang={lang}
          rows={round.mine.flatMap((r) => (indexById.has(r.id) ? [{ index: indexById.get(r.id)!, verdicts: r.verdicts }] : []))}
        />
      )}
    </div>
  );
}

function Finished({ state, lang, title }: { state: VersusState; lang: Locale; title: (slug: string) => string }) {
  const t = dictionaries[lang];
  const router = useRouter();
  const last = state.round?.ended ? state.round : state.last;
  const lastGame = useGame(last?.slug, lang);
  const [error, setError] = useState("");
  const youWin = state.winner === state.seat;

  async function rematch() {
    if (state.rematch) return router.push(`/${lang}/versus/${state.rematch}`);
    const r = await fetch(`/api/versus/${state.code}/rematch`, { method: "POST" }).catch(() => null);
    if (!r?.ok) return setError(t.versusError);
    const { code } = (await r.json()) as { code: string };
    router.push(`/${lang}/versus/${code}`);
  }

  return (
    <div className="flex flex-col gap-6">
      {last && <RoundRecap round={last} state={state} lang={lang} game={lastGame} />}
      <section role="status" className="flex flex-col items-center gap-4 border-t-8 border-brand bg-surface px-6 py-8 text-center">
        <p dir="auto" className="headline text-5xl text-balance">
          {state.winner === null ? (state.race ? t.versusRaceNoWinner : "") : youWin ? t.versusYouWin : t.versusWinner(state.players[state.winner]?.pseudo ?? "")}
        </p>
        <p className="text-sm text-muted">{last && title(last.slug)}</p>
        {state.record && state.seat !== null && (
          <p dir="auto" className="label">
            {t.versusRecord(state.players[state.seat === 0 ? 1 : 0]?.pseudo ?? "", ...state.record)}
          </p>
        )}
        <button onClick={rematch} className="btn btn-brand">
          {state.rematch ? t.versusJoinRematch : t.versusRematch}
        </button>
        <p role="alert" className="min-h-5 text-sm text-wrong">
          {error}
        </p>
      </section>
    </div>
  );
}
