"use client";

import Link from "next/link";
import { Avatar } from "@/components/character-game";
import { loadPlay, Stats, useToday } from "@/components/daily";
import { addDays, type Value } from "@/lib/game";
import { dictionaries, formatDay, type Locale } from "@/lib/i18n";

type Person = { id: string; name: string; image?: Value };

/** Jours passés, du plus récent au lancement : réponse si trouvée, sinon lien pour jouer. */
export function Archive({ slug, start, people, lang }: { slug: string; start: string; people: Person[]; lang: Locale }) {
  const t = dictionaries[lang];
  const today = useToday();
  if (!today) return <div aria-hidden className="h-40 rounded-3xl border border-line bg-surface" />;
  const byId = new Map(people.map((p) => [p.id, p]));
  const days: string[] = [];
  for (let d = addDays(today, -1); d >= start; d = addDays(d, -1)) days.push(d);

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-line bg-surface px-4 py-5">
        <Stats slug={slug} start={start} today={today} lang={lang} />
      </div>
      {days.length ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {days.map((day) => {
            const { guesses, won } = loadPlay(slug, day);
            const answer = won ? byId.get(guesses.at(-1)!) : undefined;
            return (
              <li key={day}>
                <Link
                  href={`/${lang}/${slug}?day=${day}`}
                  className="flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-2 transition hover:-translate-y-0.5 hover:border-accent/50"
                >
                  {answer ? (
                    <Avatar character={answer} size={44} />
                  ) : (
                    <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-2 font-display text-lg font-bold text-muted">
                      ?
                    </span>
                  )}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-semibold">{formatDay(day, lang)}</span>
                    <span className="truncate text-xs text-muted">
                      {answer
                        ? `${answer.name} · ${t.solved(guesses.length)}`
                        : guesses.length
                          ? t.started(guesses.length)
                          : t.notPlayed}
                    </span>
                  </span>
                  {!answer && <span aria-hidden className="text-accent">→</span>}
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
