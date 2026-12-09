import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { LangSwitch } from "@/components/lang-switch";
import { dictionaries, hasLocale, locales } from "@/lib/i18n";
import { infoPages, pages } from "@/lib/pages";
import { SITE } from "@/lib/site";
import "../globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await lang();
  return {
    title: { default: SITE.name, template: `%s · ${SITE.name}` },
    description: hasLocale(locale) ? dictionaries[locale].tagline : undefined,
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await lang();
  if (!hasLocale(locale)) notFound();
  const t = dictionaries[locale];

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}
    >
      {/* Des extensions (antivirus…) injectent des attributs sur <body> avant React. */}
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 pt-5">
          <Link
            href={`/${locale}`}
            className="group flex min-h-11 items-center gap-2 font-display text-lg font-bold tracking-tight"
          >
            <span
              aria-hidden
              className="grid size-8 place-items-center rounded-lg bg-text text-sm text-ink transition group-hover:-translate-y-0.5"
            >
              {SITE.name[0]}
            </span>
            {SITE.name}
          </Link>
          <div className="flex items-center gap-4">
            <Link href={`/${locale}/games`} className="flex min-h-11 items-center text-sm font-medium text-muted transition hover:text-text">
              {t.gamesNav}
            </Link>
            <LangSwitch current={locale} />
          </div>
        </header>
        {children}
        <footer className="mx-auto mt-auto flex w-full max-w-5xl flex-col gap-5 border-t border-line px-5 py-8 text-sm text-muted">
          <nav aria-label={t.footerNav} className="flex flex-wrap gap-x-6 gap-y-1">
            {infoPages.map((slug) => (
              <Link key={slug} href={`/${locale}/${slug}`} className="flex min-h-11 items-center transition hover:text-text">
                {pages[slug][locale].title}
              </Link>
            ))}
            <Link href={`/${locale}/feedback`} className="flex min-h-11 items-center transition hover:text-text">
              {t.feedbackTitle}
            </Link>
            <a href={SITE.repo} className="flex min-h-11 items-center transition hover:text-text">
              GitHub
            </a>
          </nav>
          <p className="text-xs leading-relaxed">{t.footer}</p>
        </footer>
      </body>
    </html>
  );
}
