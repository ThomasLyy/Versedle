"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";

// Chaque type ouvre le modèle de ticket correspondant (.github/ISSUE_TEMPLATE), champs pré-remplis par leur id.
const KINDS = ["data", "bug", "universe", "criteria", "improvement"] as const;
type Kind = (typeof KINDS)[number];
const TEMPLATE: Record<Kind, string> = {
  data: "erreur-de-donnees.yml",
  bug: "bug.yml",
  universe: "nouvel-univers.yml",
  criteria: "criteres.yml",
  improvement: "amelioration.yml",
};

const TEXT = {
  fr: {
    kind: "Type de demande",
    kinds: {
      data: "Corriger une fiche",
      bug: "Signaler un bug",
      universe: "Proposer un univers",
      criteria: "Changer les indices d'un univers",
      improvement: "Proposer une amélioration",
    },
    universe: "Univers",
    newUniverse: "Nom de l'univers proposé",
    character: "Personnage concerné",
    title: "Titre",
    titlePlaceholder: "En une phrase",
    details: {
      data: "Valeur actuelle → valeur attendue",
      bug: "Que s'est-il passé ? (date de l'énigme, ce que tu attendais)",
      universe: "Indices proposés (5 à 8 caractéristiques)",
      criteria: "Changement proposé, et pourquoi",
      improvement: "Ton idée, et pourquoi",
    },
    source: "Source (lien), facultatif",
    submit: "Ouvrir le ticket sur GitHub",
    note: "Le ticket s'ouvre sur GitHub, déjà rempli : il ne reste qu'à le relire et à l'envoyer. Un compte GitHub (gratuit) est nécessaire.",
  },
  en: {
    kind: "Request type",
    kinds: {
      data: "Fix a character sheet",
      bug: "Report a bug",
      universe: "Suggest a universe",
      criteria: "Change a universe's clues",
      improvement: "Suggest an improvement",
    },
    universe: "Universe",
    newUniverse: "Name of the suggested universe",
    character: "Character",
    title: "Title",
    titlePlaceholder: "In one sentence",
    details: {
      data: "Current value → expected value",
      bug: "What happened? (puzzle date, what you expected)",
      universe: "Suggested clues (5 to 8 traits)",
      criteria: "Suggested change, and why",
      improvement: "Your idea, and why",
    },
    source: "Source (link), optional",
    submit: "Open the issue on GitHub",
    note: "The issue opens on GitHub, already filled in: just review and submit it. A (free) GitHub account is required.",
  },
} satisfies Record<Locale, unknown>;

const field =
  "min-h-11 w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm placeholder:text-muted focus:border-text/40 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

export function FeedbackForm({ lang, universes }: { lang: Locale; universes: string[] }) {
  const t = TEXT[lang];
  const [kind, setKind] = useState<Kind>("data");
  const needsUniverse = kind === "data" || kind === "criteria" || kind === "bug";

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const universe = kind === "universe" ? v("newUniverse") : v("universe");
    const fields: Record<Kind, Record<string, string>> = {
      data: { universe, character: v("character"), fix: v("details"), source: v("source") },
      bug: { what: universe ? `[${universe}] ${v("details")}` : v("details"), browser: navigator.userAgent },
      universe: { universe, clues: v("details"), source: v("source") },
      criteria: { universe, change: v("details") },
      improvement: { idea: v("details") },
    };
    const params = new URLSearchParams({ template: TEMPLATE[kind], title: v("title"), ...fields[kind] });
    window.open(`${SITE.repo}/issues/new?${params}`, "_blank", "noopener");
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">{t.kind}</legend>
        <div className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <label
              key={k}
              className="flex min-h-10 cursor-pointer items-center rounded-full border border-line px-4 text-sm text-muted transition hover:text-text has-checked:border-text has-checked:bg-text has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-text"
            >
              <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
              {t.kinds[k]}
            </label>
          ))}
        </div>
      </fieldset>

      {kind === "universe" ? (
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t.newUniverse}
          <input name="newUniverse" required className={field} placeholder="Star Wars" />
        </label>
      ) : (
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t.universe}
          <select name="universe" required={needsUniverse && kind !== "bug"} className={field} defaultValue="">
            <option value="">—</option>
            {universes.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
      )}

      {kind === "data" && (
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t.character}
          <input name="character" required className={field} />
        </label>
      )}

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {t.title}
        <input name="title" required maxLength={120} className={field} placeholder={t.titlePlaceholder} />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {t.details[kind]}
        <textarea name="details" required rows={5} maxLength={3000} className={`${field} resize-y`} />
      </label>

      {(kind === "data" || kind === "universe") && (
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t.source}
          <input name="source" type="url" className={field} placeholder="https://" />
        </label>
      )}

      <div className="flex flex-col gap-3">
        <button
          type="submit"
          className="flex min-h-12 w-fit items-center gap-2 rounded-full bg-text px-7 font-semibold text-ink transition hover:gap-3 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
        >
          {t.submit}
          <span aria-hidden>↗</span>
        </button>
        <p className="text-sm text-muted">{t.note}</p>
      </div>
    </form>
  );
}
