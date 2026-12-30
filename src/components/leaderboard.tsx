"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SignInButtons, useSession } from "@/components/account";
import type { RankState } from "@/lib/guess";
import { dictionaries, type Locale } from "@/lib/i18n";
import { formatDuration, topPercent, type Leaderboard } from "@/lib/leaderboard";

/** Classement du jour, relu au retour sur l'onglet (en boucle, il garderait la base éveillée, donc facturée). undefined : en cours ; null : indisponible. */
function useLeaderboard(slug: string, refresh = true) {
  const [board, setBoard] = useState<Leaderboard | null>();
  useEffect(() => {
    let live = true;
    const load = () => {
      if (document.hidden) return;
      fetch(`/api/leaderboard?game=${encodeURIComponent(slug)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j: Leaderboard | null) => live && setBoard(j))
        .catch(() => live && setBoard(null));
    };
    load();
    if (refresh) document.addEventListener("visibilitychange", load);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", load);
    };
  }, [slug, refresh]);
  return board;
}

/** Page du classement : top 50, ta ligne mise en avant, ta place. */
export function LeaderboardView({ slug, lang }: { slug: string; lang: Locale }) {
  const t = dictionaries[lang];
  const board = useLeaderboard(slug);
  const { data: session } = useSession();
  if (board === undefined) return <div aria-hidden className="h-96 bg-surface" />;
  if (board === null) return <p className="text-muted">{t.leaderboardOff}</p>;
  const me = board.me;

  return (
    <div className="flex flex-col gap-6">
      {me ? (
        <p className="headline text-4xl">
          {t.yourRank(me.rank, board.total)} <span className="text-2xl text-muted">· {t.topPercent(topPercent(me.rank, board.total))}</span>
        </p>
      ) : (
        !session && (
          <div className="flex flex-col gap-3 border-l-4 border-brand bg-surface p-4">
            <p>{t.leaderboardSignIn}</p>
            <SignInButtons lang={lang} />
          </div>
        )
      )}
      {board.top.length === 0 ? (
        <p className="text-muted">{t.leaderboardEmpty}</p>
      ) : (
        <table className="w-full max-w-2xl border-separate border-spacing-y-1 text-left">
          <thead>
            <tr className="label text-xs text-muted">
              <th scope="col" className="w-16 px-3">{t.leaderboardRank}</th>
              <th scope="col" className="px-3">{t.leaderboardPlayer}</th>
              <th scope="col" className="px-3 text-right">{t.leaderboardAttempts}</th>
              <th scope="col" className="px-3 text-right">{t.leaderboardTime}</th>
            </tr>
          </thead>
          <tbody>
            {board.top.map((e) => {
              const mine = me && e.rank === me.rank && e.attempts === me.attempts && e.seconds === me.seconds;
              return (
                <tr key={`${e.rank}-${e.pseudo}`} className={mine ? "bg-accent/15" : "bg-surface"}>
                  <td className={`headline px-3 py-2 text-2xl tabular-nums ${mine ? "border-l-4 border-accent" : ""}`}>{e.rank}</td>
                  {/* Pseudo en texte brut, sens d'écriture détecté (les pseudos peuvent être en japonais, coréen…). */}
                  <td dir="auto" className="px-3 py-2 font-semibold">{e.pseudo}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{e.attempts}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted">{formatDuration(e.seconds)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

/** Dans le panneau de victoire : ta place du jour, ou pourquoi tu n'es pas classé. Rien si les comptes sont désactivés. */
export function RankNote({ slug, lang, state }: { slug: string; lang: Locale; state?: RankState }) {
  const t = dictionaries[lang];
  if (!state || state === "past") return null;
  const link = (
    <Link href={`/${lang}/${slug}/leaderboard`} className="label flex min-h-11 items-center text-accent hover:text-text">
      {t.leaderboardLink}
    </Link>
  );
  if (state !== "ranked") {
    return (
      <div className="flex flex-col items-center gap-1">
        <p className="text-sm text-muted">{t.rankState[state]}</p>
        {link}
      </div>
    );
  }
  return <MyRank slug={slug} lang={lang} link={link} />;
}

function MyRank({ slug, lang, link }: { slug: string; lang: Locale; link: React.ReactNode }) {
  const t = dictionaries[lang];
  const board = useLeaderboard(slug, false);
  return (
    <div className="flex flex-col items-center gap-1">
      {board?.me && (
        <p className="headline text-2xl">
          {t.yourRank(board.me.rank, board.total)} · {t.topPercent(topPercent(board.me.rank, board.total))}
        </p>
      )}
      {link}
    </div>
  );
}
