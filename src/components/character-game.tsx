"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { NewAchievements, useSeenInit, type UniverseMeta } from "@/components/achievements";
import { Countdown, loadCollection, loadGen, loadPlay, saveGen, savePlay, Stats, usePlays, useToday } from "@/components/daily";
import { Avatar, GuessRows, VERDICT_EMOJI } from "@/components/guess-rows";
import { RankNote } from "@/components/leaderboard";
import { SignupPrompt } from "@/components/signup-prompt";
import { track } from "@/lib/analytics";
import { isDay, normalize, REVEAL_AFTER, suggest, type Game, type Play, type Verdict } from "@/lib/game";
import { GENS, limitGame } from "@/lib/gen";
import type { GuessResponse } from "@/lib/guess";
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
  const props = { game, lang, day, today, universes, total: game.characters.length };
  return game.gens ? <GenGame key={day} {...props} /> : <PlayLoader key={day} {...props} />;
}

/** Univers à paliers : le joueur choisit jusqu'à quelle génération jouer, une fois par énigme (fixé au premier essai).
 * Le sélecteur est hors du plateau, recréé à chaque changement : il garde le focus clavier. */
function GenGame({ game, ...props }: Omit<BoardProps, "gen" | "onLock">) {
  const t = dictionaries[props.lang];
  usePlays();
  const { gen, started } = loadGen(game.slug, props.day);
  const [locked, setLocked] = useState(false); // essai en cours d'envoi, ou essais connus du serveur seulement
  // Même objet d'un rendu à l'autre : PlayLoader redemande les couleurs quand le jeu change.
  const limited = useMemo(() => limitGame(game, gen), [game, gen]);
  return (
    <div className="flex flex-col gap-6">
      {started || locked ? (
        <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
          <span className="label text-accent">{t.genRange(gen)}</span>
          <span className="text-muted">{t.genLocked}</span>
        </p>
      ) : (
        <fieldset className="flex flex-col gap-2">
          <legend className="label mb-2 text-muted">{t.genPick}</legend>
          <div className="flex flex-wrap gap-2">
            {[...Array.from({ length: GENS }, (_, i) => i + 1), undefined].map((n) => (
              <label key={n ?? "all"} className="chip cursor-pointer has-checked:bg-accent has-checked:text-ink has-focus-visible:ring-2 has-focus-visible:ring-brand">
                <input type="radio" name="gen" checked={gen === n} onChange={() => saveGen(game.slug, n)} className="sr-only" />
                {n ?? t.genAll}
              </label>
            ))}
          </div>
          <p className="text-xs text-muted">{t.genHint}</p>
        </fieldset>
      )}
      <PlayLoader key={gen ?? "all"} {...props} game={limited} gen={gen} onLock={setLocked} />
    </div>
  );
}

/** Couleurs des essais, calculées par le serveur : la réponse n'arrive dans la page qu'une fois trouvée ou révélée. */
async function check(game: Game, lang: Locale, day: string, guesses: string[], gen?: number, reveal = false): Promise<GuessResponse | null> {
  try {
    const r = await fetch("/api/guess", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game: game.slug, day, lang, guesses, ...(reveal && { reveal }), ...(gen && { gen }) }),
    });
    return r.ok ? ((await r.json()) as GuessResponse) : null;
  } catch {
    return null;
  }
}

/** game : limité au palier ; total : persos de tout l'univers (collection) ; onLock : le palier ne peut plus changer. */
type BoardProps = { game: Game; lang: Locale; day: string; today: string; universes: UniverseMeta[]; total: number; gen?: number; onLock?: (locked: boolean) => void };

/** Reprend la partie enregistrée : le serveur redonne les couleurs des essais déjà joués. */
function PlayLoader(props: BoardProps) {
  const { game, lang, day, gen } = props;
  const [saved] = useState(() => {
    const play = loadPlay(game.slug, day);
    const ids = new Set(game.characters.map((c) => c.id));
    return { ...play, guesses: play.guesses.filter((id) => ids.has(id)) }; // persos retirés des données depuis
  });
  const [loaded, setLoaded] = useState<GuessResponse | null>(); // undefined : en cours, null : échec
  useEffect(() => {
    let live = true;
    check(game, lang, day, saved.guesses, gen, !!saved.revealed).then((r) => live && setLoaded(r));
    return () => {
      live = false;
    };
  }, [game, lang, day, gen, saved]);
  if (loaded === undefined) return <div aria-hidden className="h-16 bg-surface" />;
  if (loaded === null) {
    return (
      <p role="alert" className="border-l-4 border-wrong bg-surface px-5 py-3">
        {dictionaries[lang].loadError}
      </p>
    );
  }
  return <Board {...props} saved={saved} initial={loaded} />;
}

function Board({ game, lang, day, today, universes, total, gen, onLock, saved, initial }: BoardProps & { saved: Play; initial: GuessResponse }) {
  useSeenInit(universes);
  const t = dictionaries[lang];
  const past = day !== today;
  const mode = past ? "archive" : "daily";
  const indexByName = useMemo(() => new Map(game.characters.map((c, i) => [normalize(c.name), i])), [game]);
  const indexById = useMemo(() => new Map(game.characters.map((c, i) => [c.id, i])), [game]);

  const [guesses, setGuesses] = useState(() => (initial.guesses ?? saved.guesses).flatMap((id) => indexById.get(id) ?? []));
  const [verdicts, setVerdicts] = useState<(Verdict[] | null)[]>(initial.rows);
  const [answerId, setAnswerId] = useState(initial.answer);
  const [ranked, setRanked] = useState(initial.ranked);
  const [revealed, setRevealed] = useState(!!saved.revealed && !!initial.answer && !initial.won);
  const [kept, setKept] = useState(saved.kept);
  const [pending, setPending] = useState(false);
  const [fresh, setFresh] = useState<number | null>(null); // essai à révéler en animation
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [manualShare, setManualShare] = useState(""); // résultat à copier à la main si le presse-papier est refusé

  const answerIndex = answerId === undefined ? undefined : indexById.get(answerId);
  const answer = answerIndex === undefined ? undefined : game.characters[answerIndex];
  const won = answerIndex !== undefined && guesses.includes(answerIndex);
  const guessed = new Set(guesses);
  const ids = (list: number[]) => list.map((i) => game.characters[i].id);

  const locked = pending || guesses.length > 0 || revealed;
  useEffect(() => onLock?.(locked), [onLock, locked]);

  const save = (play: Play) => savePlay(game.slug, day, { ...play, ...(gen && { gen }) });

  function persist(next: number[], extra: Partial<Play> = {}) {
    save({
      guesses: ids(next),
      won: answerIndex !== undefined && next.includes(answerIndex),
      late: past,
      ...(revealed && answerId && { revealed: answerId, kept }),
      ...extra,
    });
  }

  async function reveal() {
    if (pending) return;
    setPending(true);
    const r = await check(game, lang, day, ids(guesses), gen, true);
    setPending(false);
    if (!r?.answer) return setError(t.checkError);
    setAnswerId(r.answer);
    setRevealed(true);
    if (r.ranked) setRanked(r.ranked);
    save({ guesses: ids(guesses), won: false, late: past, revealed: r.answer });
    track("puzzle_reveal", { universe: game.slug, attempts: guesses.length, mode });
  }

  function keep(choice: boolean) {
    setKept(choice);
    persist(guesses, { revealed: answerId, kept: choice });
  }
  const remaining = game.characters.filter((_, i) => !guessed.has(i)).map((c) => c.name);
  const suggestions = open ? suggest(remaining, input) : [];
  const active = Math.min(activeIndex, suggestions.length - 1);

  async function guess(name: string) {
    if (pending) return; // un essai à la fois : pas de double envoi sur double Entrée
    const index = indexByName.get(normalize(name));
    if (index === undefined) return setError(t.unknown);
    if (guesses.includes(index)) return setError(t.already);
    const next = [...guesses, index];
    // Affiché tout de suite, en attente ; coloré à la réponse du serveur.
    setGuesses(next);
    setVerdicts([...verdicts, null]);
    setFresh(index);
    setPending(true);
    setInput("");
    setError("");
    setActiveIndex(0);
    const r = await check(game, lang, day, ids(next), gen);
    setPending(false);
    if (!r) {
      // Rien n'est compté : l'essai est retiré et rendu au champ.
      setGuesses(guesses);
      setVerdicts(verdicts);
      setFresh(null);
      setInput(name);
      return setError(t.checkError);
    }
    // Le serveur fait foi (joueur connecté sur l'énigme du jour : sa liste d'essais est celle du serveur).
    const final = r.guesses ? r.guesses.flatMap((id) => indexById.get(id) ?? []) : next;
    setGuesses(final);
    setVerdicts(r.rows);
    if (r.answer) setAnswerId(r.answer);
    if (r.ranked) setRanked(r.ranked);
    save({ guesses: ids(final), won: r.won, late: past });
    if (final.length === 1) track("puzzle_start", { universe: game.slug, attempts: 1, mode });
    if (r.won) track("puzzle_win", { universe: game.slug, attempts: final.length, mode });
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
    const rows = verdicts.map((row) => (row ?? []).map((v) => VERDICT_EMOJI[v]).join(""));
    // Au-delà de 8 essais : les 6 premiers, le nombre de lignes sautées, le dernier.
    const shown = rows.length > 8 ? [...rows.slice(0, 6), `⋯ +${rows.length - 7}`, rows[rows.length - 1]] : rows;
    const score = won ? t.shareFound(guesses.length) : t.shareLost(guesses.length);
    return [t.shareTitle(gen ? `${game.title} (${t.genRange(gen)})` : game.title, formatDay(day, lang)), score, ...shown].join("\n");
  }

  async function share() {
    track("puzzle_share", { universe: game.slug, attempts: guesses.length, mode });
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
      {t.addedToCollection(loadCollection(game.slug, game.start, today).size, total)}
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
            {t.archive}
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
      {won && answer ? (
        <section
          role="status"
          className="pop flex flex-col items-center gap-4 border-t-8 border-accent bg-surface px-6 py-8 text-center"
          style={{ animationDelay: `${revealDelay}ms` }}
        >
          <Avatar character={answer} size={128} className="border-b-4 border-accent" />
          <p className="headline max-w-lg text-4xl text-balance">{t.won(answer.name, guesses.length)}</p>
          {collectionLink}
          <RankNote slug={game.slug} lang={lang} state={ranked} />
          <NewAchievements universes={universes} lang={lang} />
          <SignupPrompt lang={lang} />
          {shareBlock}
          {footer}
        </section>
      ) : revealed && answer ? (
        <section role="status" className="flex flex-col items-center gap-4 border-t-8 border-line bg-surface px-6 py-8 text-center">
          <Avatar character={answer} size={128} className="border-b-4 border-line" />
          <p className="headline max-w-lg text-4xl text-balance">{t.revealed(answer.name)}</p>
          <RankNote slug={game.slug} lang={lang} state={ranked} />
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

      <GuessRows
        game={game}
        lang={lang}
        rows={guesses.map((index, k) => ({ index, verdicts: verdicts[k] ?? null }))}
        fresh={fresh}
        highlight={answerIndex}
      />
    </div>
  );
}
