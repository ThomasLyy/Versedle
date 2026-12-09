"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n";

/** Liens FR / EN vers la même page dans l'autre langue. */
export function LangSwitch({ current }: { current: Locale }) {
  const pathname = usePathname();
  const rest = pathname.replace(/^\/[^/]+/, ""); // retire le préfixe de langue

  return (
    <nav aria-label="Language" className="flex rounded-full border border-line bg-surface p-1 text-xs font-semibold">
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          aria-current={l === current ? "true" : undefined}
          className={`grid min-h-11 min-w-11 place-items-center rounded-full uppercase transition ${
            l === current ? "bg-text text-ink" : "text-muted hover:text-text"
          }`}
        >
          {l}
        </Link>
      ))}
    </nav>
  );
}
