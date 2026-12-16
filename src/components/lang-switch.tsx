"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n";

/** Liens FR / EN vers la même page dans l'autre langue. */
export function LangSwitch({ current }: { current: Locale }) {
  const pathname = usePathname();
  return <LangLinks current={current} rest={pathname.replace(/^\/[^/]+/, "")} />; // retire le préfixe de langue
}

/** rest : chemin après la langue ; vide dans la version prérendue des pages à paramètre libre (salon versus). */
export function LangLinks({ current, rest }: { current: Locale; rest: string }) {
  return (
    <nav aria-label="Language" className="flex text-xs font-bold">
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          aria-current={l === current ? "true" : undefined}
          className={`cut-sm grid min-h-11 min-w-11 place-items-center uppercase transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-text ${
            l === current ? "bg-brand text-ink" : "text-muted hover:text-text"
          }`}
        >
          {l}
        </Link>
      ))}
    </nav>
  );
}
