"use client";

import type { ReactNode } from "react";

/** Menu burger mobile : popover natif (fermeture au clic dehors et Échap), refermé au clic sur un lien. */
export function MobileMenu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <button
        type="button"
        popoverTarget="mobile-menu"
        aria-label={label}
        className="flex min-h-11 min-w-11 items-center justify-center text-muted transition hover:text-brand sm:hidden"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
        </svg>
      </button>
      <nav
        id="mobile-menu"
        popover="auto"
        aria-label={label}
        onClick={(e) => (e.target as Element).closest("a") && e.currentTarget.hidePopover()}
        className="fixed top-16 right-5 bottom-auto left-auto m-0 min-w-48 flex-col rounded-lg border border-line bg-surface px-5 py-2 text-text [&:popover-open]:flex"
      >
        {children}
      </nav>
    </>
  );
}
