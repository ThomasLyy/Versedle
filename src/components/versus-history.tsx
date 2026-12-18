"use client";

import { useEffect, useState } from "react";
import { dictionaries, type Locale } from "@/lib/i18n";
import type { VersusHistory } from "@/lib/versus-db";

/** Page compte : affrontements contre d'autres comptes, bilan par adversaire puis dernières parties. Rien en cas d'échec. */
export function VersusHistoryPanel({ lang }: { lang: Locale }) {
  const t = dictionaries[lang];
  const [history, setHistory] = useState<VersusHistory | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/versus/history")
      .then((r) => (r.ok ? (r.json() as Promise<VersusHistory>) : null))
      .then((h) => live && setHistory(h))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!history) return null;
  const date = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <section className="flex flex-col gap-4 bg-surface p-5">
      <h2 className="headline text-3xl">{t.versusHistory}</h2>
      {!history.matches.length ? (
        <p className="text-muted">{t.versusHistoryEmpty}</p>
      ) : (
        <>
          <h3 className="label text-muted">{t.versusHistoryOpponents}</h3>
          <ul className="flex flex-col gap-1">
            {history.opponents.map((o, i) => (
              <li key={i} className="flex justify-between gap-4">
                <span dir="auto" className="truncate font-semibold">{o.pseudo}</span>
                <span className="shrink-0 tabular-nums">{t.versusHistoryRecord(o.wins, o.losses)}</span>
              </li>
            ))}
          </ul>
          <h3 className="label text-muted">{t.versusHistoryRecent}</h3>
          <ul className="flex flex-col gap-1">
            {history.matches.map((m) => (
              <li key={m.code} className="flex items-baseline justify-between gap-4">
                <span className="min-w-0 truncate">
                  <span className={m.won ? "text-correct" : "text-wrong"}>{m.won ? "✓" : "✗"}</span>{" "}
                  <span dir="auto" className="font-semibold">{m.opponent}</span>
                </span>
                <span className="shrink-0 text-sm text-muted tabular-nums">
                  {m.mine} – {m.theirs} · {date.format(new Date(m.at))}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
