"use client";

import { GENS } from "@/lib/gen";
import { dictionaries, type Locale } from "@/lib/i18n";

/** « Jusqu'à la génération : 1 … 8, Toutes » ; value absente : toutes. */
export function GenPicker({ value, onChange, lang, hint }: { value?: number; onChange: (gen?: number) => void; lang: Locale; hint?: string }) {
  const t = dictionaries[lang];
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="label mb-2 text-muted">{t.genPick}</legend>
      <div className="flex flex-wrap gap-2">
        {[...Array.from({ length: GENS }, (_, i) => i + 1), undefined].map((n) => (
          <label key={n ?? "all"} className="chip cursor-pointer has-checked:bg-accent has-checked:text-ink has-focus-visible:ring-2 has-focus-visible:ring-brand">
            <input type="radio" name="gen" checked={value === n} onChange={() => onChange(n)} className="sr-only" />
            {n ?? t.genAll}
          </label>
        ))}
      </div>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </fieldset>
  );
}
