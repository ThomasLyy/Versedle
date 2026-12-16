"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Countdown, loadCollection, loadPlay, savePlay, Stats, useToday } from "@/components/daily";
import {
  compare,
  formatBirthday,
  isDay,
  normalize,
  REVEAL_AFTER,
  suggest,
  type Game,
  type Play,
  type Value,
  type Verdict,
} from "@/lib/game";
import { NewAchievements, useSeenInit, type UniverseMeta } from "@/components/achievements";
import { SignupPrompt } from "@/components/signup-prompt";
import { track } from "@/lib/analytics";
import { dictionaries, formatDay, type Locale } from "@/lib/i18n";

/** Énigme du jour, ou d'un jour passé avec ?day=AAAA-MM-JJ (depuis l'historique). */
export function CharacterGame({ game, lang, universes }: { game: Game; lang: Locale; universes: UniverseMeta[] }) {
  // null côté serveur : la date et le localStorage n'existent que dans le navigateur.
  // À minuit la date change, et key={day} recrée le plateau sur la nouvelle énigme.
  const today = useToday();
  const asked = useSearchParams().get("day");
  if (!today) return <div aria-hidden className="h-16 bg-surface" />;
  // Jour passé seulement : un ?day= futur ou mal formé retombe sur aujourd'hui (l'API refuse aussi demain).
  const day = asked && isDay(asked) && asked >= game.start && asked < today ? asked : today;
  return <AnswerLoader key={day} game={game} lang={lang} day={day} today={today} universes={universes} />;
}

/** Demande au serveur le perso à trouver ce jour-là : le calendrier n'est jamais envoyé au navigateur. */
function AnswerLoader(props: { game: Game; lang: Locale; day: string; today: string; universes: UniverseMeta[] }) {
  const { game, lang, day } = props;
  const [answer, setAnswer] = useState<string | null>(); // undefined : en cours, null : échec
  useEffect(() => {
    let live = true;
    fetch(`/api/answer?game=${encodeURIComponent(game.slug)}&day=${day}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { id?: unknown }) => live && setAnswer(game.characters.some((c) => c.id === j.id) ? (j.id as string) : null))
      .catch(() => live && setAnswer(null));
    return () => {
      live = false;
    };
  }, [game, day]);
  if (answer === undefined) return <div aria-hidden className="h-16 bg-surface" />;
  if (answer === null) {
    return (
      <p role="alert" className="border-l-4 border-wrong bg-surface px-5 py-3">
        {dictionaries[lang].loadError}
      </p>
    );
  }
  return <Board {...props} answerId={answer} />;
}

const VERDICT_STYLE: Record<Verdict, string> = {
  correct: "bg-correct",
  partial: "bg-partial",
  wrong: "bg-wrong",
  higher: "bg-wrong",
  lower: "bg-wrong",
  unknown: "bg-surface-2 text-muted",
};
const VERDICT_EMOJI: Record<Verdict, string> = {
  correct: "🟩",
  partial: "🟧",
  wrong: "🟥",
  higher: "⬆️",
  lower: "⬇️",
  unknown: "⬛",
};

/** Portrait carré du perso, ou son initiale quand il n'a pas d'image. */
export function Avatar({ character, size, className = "" }: { character: { name: string; image?: Value }; size: number; className?: string }) {
  const style = { width: size, height: size };
  if (typeof character.image !== "string") {
    return (
      <span
        aria-hidden
        style={style}
        className={`headline grid shrink-0 place-items-center bg-surface-2 text-muted ${className}`}
      >
        {character.name[0]}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- portraits locaux de 160 px, déjà optimisés
    <img
      src={character.image}
      alt=""
      width={size}
      height={size}
      style={style}
      className={`shrink-0 bg-surface-2 object-cover ${className}`}
    />
  );
}

function format(value: Value, unit: string | undefined, lang: Locale) {
  // Une valeur par ligne : « Observation / Armement / Rois » sur une ligne déborde des cases.
  if (Array.isArray(value)) return value.map((v) => <span key={v} className="block">{v}</span>);
  if (typeof value === "number") {
    // compact : « 4,05 Md » au lieu de « 4 048 900 000 », seulement à partir du million (« 1 187 cm » reste lisible).
    const n = value.toLocaleString(lang, { notation: value >= 1e6 ? "compact" : "standard", maximumFractionDigits: 2 });
    return `${n}${unit ? ` ${unit}` : ""}`;
  }
  return formatBirthday(value, lang);
}

function Board({ game, lang, day, today, answerId, universes }: { game: Game; lang: Locale; day: string; today: string; answerId: string; universes: UniverseMeta[] }) {
  useSeenInit(universes);
  const t = dictionaries[lang];
  const past = day !== today;
  const indexByName = useMemo(() => new Map(game.characters.map((c, i) => [normalize(c.name), i])), [game]);
  const indexById = useMemo(() => new Map(game.characters.map((c, i) => [c.id, i])), [game]);
  const answerIndex = indexById.get(answerId)!; // vérifié par AnswerLoader
  const answer = game.characters[answerIndex];

  const [saved] = useState(() => loadPlay(game.slug, day));
  const [guesses, setGuesses] = useState(() => saved.guesses.flatMap((id) => indexById.get(id) ?? []));
  const [revealed, setRevealed] = useState(saved.revealed === answerId);
  const [kept, setKept] = useState(saved.kept);
  const [fresh, setFresh] = useState<number | null>(null); // essai à révéler en animation
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [manualShare, setManualShare] = useState(""); // résultat à copier à la main si le presse-papier est refusé

  const won = guesses.includes(answerIndex);
  const guessed = new Set(guesses);

  function persist(next: number[], extra: Partial<Play> = {}) {
    savePlay(game.slug, day, {
      guesses: next.map((i) => game.characters[i].id),
      won: next.includes(answerIndex),
      late: past,
      ...(revealed && { revealed: answerId, kept }),
      ...extra,
    });
  }

  function reveal() {
    setRevealed(true);
    persist(guesses, { revealed: answerId });
    track("puzzle_reveal", game.slug, guesses.length);
  }

  function keep(choice: boolean) {
    setKept(choice);
    persist(guesses, { revealed: answerId, kept: choice });
  }
  const remaining = game.characters.filter((_, i) => !guessed.has(i)).map((c) => c.name);
  const suggestions = open ? suggest(remaining, input) : [];
  const active = Math.min(activeIndex, suggestions.length - 1);

  function guess(name: string) {
    const index = indexByName.get(normalize(name));
    if (index === undefined) return setError(t.unknown);
    if (guesses.includes(index)) return setError(t.already);
    const next = [...guesses, index];
    setGuesses(next);
    setFresh(index);
    persist(next);
    if (next.length === 1) track("puzzle_start", game.slug, 1);
    if (index === answerIndex) track("puzzle_win", game.slug, next.length);
    setInput("");
    setError("");
    setActiveIndex(0);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // Entrée valide la suggestion surlignée (la 1re par défaut), sinon le texte tapé tel quel.
    guess(active >= 0 ? suggestions[active] : input);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!suggestions.length) return setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((active + step + suggestions.length) % suggestions.length);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  // Texte partagé : titre, score, une ligne d'emojis par essai (sans la réponse), lien.
  function shareText() {
    const rows = guesses.map((i) =>
      game.attributes.map((a) => VERDICT_EMOJI[compare(a, game.characters[i], answer)]).join(""),
    );
    // Au-delà de 8 essais : les 6 premiers, le nombre de lignes sautées, le dernier.
    const shown = rows.length > 8 ? [...rows.slice(0, 6), `⋯ +${rows.length - 7}`, rows[rows.length - 1]] : rows;
    const score = won ? t.shareFound(guesses.length) : t.shareLost(guesses.length);
    return [t.shareTitle(game.title, formatDay(day, lang)), score, ...shown].join("\n");
  }

  async function share() {
    track("puzzle_share", game.slug, guesses.length);
    const url = `${location.origin}/${lang}/${game.slug}${past ? `?day=${day}` : ""}`;
    const text = `${shareText()}\n${url}`;
    try {
      // Mobile : la feuille de partage du téléphone. Ordinateur : le presse-papier (https / localhost seulement).
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setManualShare(text); // partage annulé : rien à faire
    }
  }

  // Le dernier essai gagnant se révèle avant le panneau de victoire.
  const revealDelay = fresh === answerIndex ? game.attributes.length * 110 + 400 : 0;
  const link = "label flex min-h-11 items-center text-accent hover:text-text";
  const collectionLink = (
    <Link href={`/${lang}/${game.slug}/collection`} className={link}>
      {t.addedToCollection(loadCollection(game.slug, game.start, today).size, game.characters.length)} ▶
    </Link>
  );
  // Partage : aperçu du résultat, puis le bouton (et le texte à copier à la main si le presse-papier refuse).
  const shareBlock = (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <figure className="w-full border-l-4 border-accent bg-surface-2 px-4 py-3 text-left">
        <figcaption className="label mb-2 text-muted">{t.sharePreview}</figcaption>
        <pre className="font-mono text-sm leading-snug whitespace-pre-wrap">{shareText()}</pre>
      </figure>
      <button onClick={share} className="btn btn-accent">
        {copied ? t.copied : t.share}
      </button>
      {manualShare && (
        <textarea
          readOnly
          aria-label={t.share}
          value={manualShare}
          rows={manualShare.split("\n").length}
          onFocus={(e) => e.target.select()}
          autoFocus
          className="w-full resize-none border border-line bg-surface-2 p-3 text-center font-mono text-sm"
        />
      )}
    </div>
  );
  // Bas des panneaux de fin (trouvé ou révélé) : stats, puis la suite.
  const footer = (
    <>
      <div className="w-full max-w-md border-t border-line pt-4">
        <Stats slug={game.slug} start={game.start} today={today} lang={lang} />
      </div>
      <div>
        {past ? (
          <Link href={`/${lang}/${game.slug}/archive`} className={link}>
            {t.archive} →
          </Link>
        ) : (
          <Countdown lang={lang} />
        )}
      </div>
    </>
  );

  return (
    <div className="flex flex-col gap-6">
      {past && (
        <p className="flex flex-wrap items-center justify-between gap-2 border-l-4 border-accent bg-surface px-5 py-2 text-sm">
          <span className="label">{t.pastPuzzle(formatDay(day, lang))}</span>
          <Link href={`/${lang}/${game.slug}`} className="label flex min-h-11 items-center text-accent hover:text-text">
            {t.backToToday}
          </Link>
        </p>
      )}
      {won ? (
        <section
          role="status"
          className="pop flex flex-col items-center gap-4 border-t-8 border-accent bg-surface px-6 py-8 text-center"
          style={{ animationDelay: `${revealDelay}ms` }}
        >
          <Avatar character={answer} size={128} className="border-b-4 border-accent" />
          <p className="headline max-w-lg text-4xl text-balance">{t.won(answer.name, guesses.length)}</p>
          {collectionLink}
          <NewAchievements universes={universes} lang={lang} />
          <SignupPrompt lang={lang} />
          {shareBlock}
          {footer}
        </section>
      ) : revealed ? (
        <section role="status" className="flex flex-col items-center gap-4 border-t-8 border-line bg-surface px-6 py-8 text-center">
          <Avatar character={answer} size={128} className="border-b-4 border-line" />
          <p className="headline max-w-lg text-4xl text-balance">{t.revealed(answer.name)}</p>
          {kept === undefined ? (
            <div className="flex flex-col items-center gap-3">
              <p className="label">{t.keepQuestion}</p>
              <div className="flex gap-3">
                <button onClick={() => keep(true)} className="btn btn-accent">
                  {t.yes}
                </button>
                <button onClick={() => keep(false)} className="btn btn-ghost">
                  {t.no}
                </button>
              </div>
            </div>
          ) : kept ? (
            collectionLink
          ) : (
            <p className="text-muted">{t.notKept}</p>
          )}
          {shareBlock}
          {footer}
        </section>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-2">
          <label htmlFor="guess" className="label text-muted">
            {t.typeName}
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                id="guess"
                role="combobox"
                aria-expanded={suggestions.length > 0}
                aria-controls="guess-suggestions"
                aria-autocomplete="list"
                aria-activedescendant={active >= 0 ? `suggestion-${active}` : undefined}
                aria-describedby="guess-error"
                placeholder={t.placeholder}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setOpen(true);
                  setActiveIndex(0);
                }}
                onKeyDown={onKeyDown}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                autoComplete="off"
                className="h-14 w-full border-b-4 border-line bg-surface px-5 text-lg font-medium placeholder:text-muted/70 focus:border-accent focus:outline-none"
              />
              {suggestions.length > 0 && (
                <ul
                  id="guess-suggestions"
                  role="listbox"
                  className="absolute z-20 mt-1 w-full overflow-hidden border-t-4 border-accent bg-surface-2 p-1 shadow-2xl shadow-black/60"
                >
                  {suggestions.map((name, i) => (
                    <li
                      key={name}
                      id={`suggestion-${i}`}
                      role="option"
                      aria-selected={i === active}
                      // mousedown + preventDefault : le champ garde le focus, pas de blur avant le clic.
                      onMouseDown={(e) => {
                        e.preventDefault();
                        guess(name);
                      }}
                      onMouseEnter={() => setActiveIndex(i)}
                      className={`flex cursor-pointer items-center gap-3 border-l-4 px-3 py-1.5 ${
                        i === active ? "border-accent bg-accent/15 text-text" : "border-transparent text-text/90"
                      }`}
                    >
                      <Avatar character={game.characters[indexByName.get(normalize(name))!]} size={40} />
                      <span className="font-semibold">{name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button className="btn btn-accent min-h-14">
              {t.submit}
            </button>
          </div>
          <p id="guess-error" className="min-h-5 text-sm text-rose-300" aria-live="polite">
            {error}
          </p>
          {(past || guesses.length >= REVEAL_AFTER) && (
            <button type="button" onClick={reveal} className="btn btn-ghost self-start">
              {t.reveal}
            </button>
          )}
        </form>
      )}

      {guesses.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
            <span className="headline text-2xl text-text">{t.attempts(guesses.length)}</span>
            <ul className="flex flex-wrap gap-3">
              {(["correct", "partial", "wrong", "unknown"] as const).map((v) => (
                <li key={v} className="flex items-center gap-1.5">
                  <span aria-hidden className={`cut-sm h-3 w-4 ${VERDICT_STYLE[v]}`} />
                  {t.legend[v]}
                </li>
              ))}
              <li className="flex items-center gap-1.5">
                <span aria-hidden className="font-bold text-text">↑↓</span>
                {t.legend.arrows}
              </li>
            </ul>
          </div>
          {/* relative : sinon les sr-only (absolute) des cellules sortent du défilement et élargissent la page sur mobile. */}
          <div className="relative -mx-5 overflow-x-auto px-5 pb-2 [scrollbar-color:var(--color-surface-2)_transparent] [scrollbar-width:thin]">
            {/* Écarts en bordures (4 px de chaque côté) et pas en border-spacing : deux cases voisines partagent le même bord,
                l'écart reste de 8 px même quand les colonnes ont des largeurs fractionnaires. */}
            <table className="w-full border-separate border-spacing-0 text-center text-sm">
              <thead>
                <tr>
                  <th scope="col" className="label border-x-4 border-transparent pb-1 pl-3 pr-2 text-left text-xs text-muted">
                    {t.name}
                  </th>
                  {game.attributes.map((a) => (
                    <th key={a.key} scope="col" className="label px-2 pb-1 text-xs text-muted">
                      {a.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...guesses].reverse().map((index) => {
                  const c = game.characters[index];
                  const animate = index === fresh;
                  return (
                    <tr key={index}>
                      <th
                        scope="row"
                        className={`min-w-40 border-4 border-ink bg-clip-padding px-2 py-2 pl-3 text-left font-bold ${
                          index === answerIndex ? "bg-accent/15 shadow-[inset_4px_0_0_var(--accent)]" : "bg-surface"
                        }`}
                      >
                        <span className="flex items-center gap-3 pr-2">
                          <Avatar character={c} size={44} />
                          {/* min-w sur la cellule : Safari mobile calcule mal la largeur d'un flex dans une table et laissait le nom déborder. */}
                          <span className="min-w-0 max-w-36 leading-tight [overflow-wrap:anywhere]">{c.name}</span>
                        </span>
                      </th>
                      {game.attributes.map((a, i) => {
                        const v = compare(a, c, answer);
                        return (
                          <td
                            key={a.key}
                            className={`h-[4.5rem] min-w-20 border-4 border-ink bg-clip-padding px-2 py-1.5 font-semibold leading-tight ${v === "unknown" ? "" : "text-white"} ${VERDICT_STYLE[v]} ${animate ? "reveal" : ""}`}
                            style={{ "--i": i } as React.CSSProperties}
                          >
                            {format(c[a.key], a.unit, lang)}
                            {v === "higher" && <span aria-hidden> ↑</span>}
                            {v === "lower" && <span aria-hidden> ↓</span>}
                            <span className="sr-only"> ({t.verdict[v]})</span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
