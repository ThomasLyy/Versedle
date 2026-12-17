"use client";

import { formatBirthday, type Game, type Value, type Verdict } from "@/lib/game";
import { dictionaries, type Locale } from "@/lib/i18n";

export const VERDICT_STYLE: Record<Verdict, string> = {
  correct: "bg-correct",
  partial: "bg-partial",
  wrong: "bg-wrong",
  higher: "bg-wrong",
  lower: "bg-wrong",
  unknown: "bg-surface-2 text-muted",
};
export const VERDICT_EMOJI: Record<Verdict, string> = {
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

function format(value: Value, { unit, zero }: { unit?: string; zero?: string }, lang: Locale) {
  // Une valeur par ligne : « Observation / Armement / Rois » sur une ligne déborde des cases.
  if (Array.isArray(value)) return value.map((v) => <span key={v} className="block">{v}</span>);
  if (value === 0 && zero) return zero;
  if (typeof value === "number") {
    // compact : « 4,05 Md » au lieu de « 4 048 900 000 », seulement à partir du million (« 1 187 cm » reste lisible).
    const n = value.toLocaleString(lang, { notation: value >= 1e6 ? "compact" : "standard", maximumFractionDigits: 2 });
    return `${n}${unit ? ` ${unit}` : ""}`;
  }
  return formatBirthday(value, lang);
}

/** Une ligne par essai, la plus récente en haut. verdicts null : essai en attente de la réponse du serveur. */
type GuessRow = { index: number; verdicts: Verdict[] | null };

/** Tableau des essais (plateau du jour et versus). highlight : index de la réponse, une fois connue. */
export function GuessRows({
  game,
  lang,
  rows,
  fresh = null,
  highlight,
}: {
  game: Game;
  lang: Locale;
  rows: GuessRow[];
  fresh?: number | null;
  highlight?: number;
}) {
  const t = dictionaries[lang];
  if (!rows.length) return null;
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <span className="headline text-2xl text-text">{t.attempts(rows.length)}</span>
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
            {[...rows].reverse().map(({ index, verdicts }) => {
              const c = game.characters[index];
              const animate = index === fresh;
              return (
                <tr key={index}>
                  <th
                    scope="row"
                    className={`min-w-40 border-4 border-ink bg-clip-padding px-2 py-2 pl-3 text-left font-bold ${
                      index === highlight ? "bg-accent/15 shadow-[inset_4px_0_0_var(--accent)]" : "bg-surface"
                    }`}
                  >
                    <span className="flex items-center gap-3 pr-2">
                      <Avatar character={c} size={44} />
                      {/* min-w sur la cellule : Safari mobile calcule mal la largeur d'un flex dans une table et laissait le nom déborder. */}
                      <span className="min-w-0 max-w-36 leading-tight [overflow-wrap:anywhere]">{c.name}</span>
                    </span>
                  </th>
                  {game.attributes.map((a, i) => {
                    const v = verdicts?.[i];
                    // Sans verdict : essai en cours de vérification par le serveur, case neutre qui pulse.
                    if (!v) {
                      return (
                        <td
                          key={a.key}
                          className="h-[4.5rem] min-w-20 animate-pulse border-4 border-ink bg-surface-2 bg-clip-padding px-2 py-1.5 font-semibold leading-tight text-muted"
                        >
                          {format(c[a.key], a, lang)}
                        </td>
                      );
                    }
                    return (
                      <td
                        key={a.key}
                        className={`h-[4.5rem] min-w-20 border-4 border-ink bg-clip-padding px-2 py-1.5 font-semibold leading-tight ${v === "unknown" ? "" : "text-white"} ${VERDICT_STYLE[v]} ${animate ? "reveal" : ""}`}
                        style={{ "--i": i } as React.CSSProperties}
                      >
                        {format(c[a.key], a, lang)}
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
  );
}
