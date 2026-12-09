"use client";

import Link from "next/link";
import { Avatar } from "@/components/character-game";
import { loadPlay, Stats, usePlays, useToday } from "@/components/daily";
import { addDays, type Value } from "@/lib/game";
import { dictionaries, formatDay, type Locale } from "@/lib/i18n";

type Person = { id: string; name: string; image?: Value };

/** Jours passés, du plus récent au lancement : réponse si trouvée, sinon lien pour jouer. */
export function Archive({ slug, start, people, lang }: { slug: string; start: string; people: Person[]; lang: Locale }) {
  const t = dictionaries[lang];
  const today = useToday();
  usePlays();
  if (!today) return <div aria-hidden className="h-40 bg-surface" />;
  const byId = new Map(people.map((p) => [p.id, p]));
  const days: string[] = [];
  for (let d = addDays(today, -1); d >= start; d = addDays(d, -1)) days.push(d);

  return (
    <div className="flex flex-col gap-6">
      <div className="border-t-4 border-accent bg-surface px-4 py-5">
        <Stats slug={slug} start={start} today={today} lang={lang} />
      </div>
      {days.length ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {days.map((day) => {
            const { guesses, won, revealed } = loadPlay(slug, day);
            const answer = byId.get(won ? guesses.at(-1)! : (revealed ?? ""));
            return (
              <li key={day}>
                <Link
                  href={`/${lang}/${slug}?day=${day}`}
                  className={`flex min-h-16 items-center gap-3 border-l-4 bg-surface px-3 py-2 transition hover:bg-surface-2 ${answer ? "border-accent" : "border-transparent"}`}
                >
                  {answer ? (
                    <Avatar character={answer} size={44} />
                  ) : (
                    <span aria-hidden className="headline grid size-11 shrink-0 place-items-center bg-surface-2 text-2xl text-muted/50">
                      ?
                    </span>
                  )}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="label">{formatDay(day, lang)}</span>
                    <span className="truncate text-xs text-muted">
                      {answer
                        ? `${answer.name} · ${won ? t.solved(guesses.length) : t.revealedShort}`
                        : guesses.length
                          ? t.started(guesses.length)
                          : t.notPlayed}
                    </span>
                  </span>
                  {!answer && <span aria-hidden className="text-sm text-accent">▶</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-muted">{t.noArchive}</p>
      )}
    </div>
  );
}
