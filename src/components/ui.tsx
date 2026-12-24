import Link from "next/link";

/** Lien de retour en haut de page. */
export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="label flex min-h-11 w-fit items-center text-muted transition hover:text-text">
      {children}
    </Link>
  );
}

/** En-tête de page : surtitre facultatif, titre, une phrase au plus. `bar` : tranche à la couleur de l'univers. */
export function PageHeader({ eyebrow, title, text, bar = false }: { eyebrow?: string; title: string; text?: string; bar?: boolean }) {
  return (
    <header className={`flex flex-col gap-3 ${bar ? "border-l-8 border-accent pl-5" : ""}`}>
      {eyebrow && <span className="label text-accent">{eyebrow}</span>}
      <h1 className="headline text-[min(12.5vw,3.75rem)] sm:text-7xl">{title}</h1>
      {text && <p className="max-w-xl text-lg text-muted">{text}</p>}
    </header>
  );
}
