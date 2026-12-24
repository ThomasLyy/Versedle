import { Suspense } from "react";
import { AccountButton } from "@/components/account";
import { Sync } from "@/components/sync";
import type { Metadata } from "next";
import Link from "next/link";
import { Barlow, Big_Shoulders } from "next/font/google";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { CookieBanner, CookieSettings } from "@/components/cookie-banner";
import { HolidayBanner } from "@/components/daily";
import { LangLinks, LangSwitch } from "@/components/lang-switch";
import { MobileMenu } from "@/components/mobile-menu";
import { UpdateNotice } from "@/components/update-notice";
import { dictionaries, hasLocale, locales } from "@/lib/i18n";
import { changelog, infoPages, pages } from "@/lib/pages";
import { SITE } from "@/lib/site";
import "../globals.css";

const shoulders = Big_Shoulders({ variable: "--font-shoulders", subsets: ["latin"], weight: ["700", "900"] });
const barlow = Barlow({ variable: "--font-barlow", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await lang();
  return {
    metadataBase: new URL(SITE.url),
    title: { default: SITE.name, template: `%s · ${SITE.name}` },
    description: hasLocale(locale) ? dictionaries[locale].tagline : undefined,
    // Hérité par toutes les pages : leur titre et leur description y sont repris, l'image vient de opengraph-image.tsx.
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: locale === "fr" ? "fr_FR" : "en_US",
      alternateLocale: locale === "fr" ? "en_US" : "fr_FR",
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Logo : « VERSE » + « DLE » en jaune, le nom découpé comme il est construit. */
function Wordmark() {
  return (
    <span className="headline text-3xl">
      VERSE<span className="text-brand">DLE</span>
    </span>
  );
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await lang();
  if (!hasLocale(locale)) notFound();
  const t = dictionaries[locale];
  const nav = "label flex min-h-11 items-center text-muted transition hover:text-brand";
  const links = (className: string) => (
    <>
      <Link href={`/${locale}/games`} className={className}>
        {t.gamesNav}
      </Link>
      <Link href={`/${locale}/collection`} className={className}>
        {t.collectionNav}
      </Link>
      <Link href={`/${locale}/versus`} className={className}>
        {t.versusNav}
      </Link>
      <Link href={`/${locale}/achievements`} className={className}>
        {t.achievementsNav}
      </Link>
      <AccountButton lang={locale} className={className} />
    </>
  );

  return (
    <html lang={locale} className={`${shoulders.variable} ${barlow.variable} h-full antialiased`}>
      {/* Des extensions (antivirus…) injectent des attributs sur <body> avant React. */}
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <HolidayBanner lang={locale} />
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-5 pt-4 sm:gap-4">
          <Link href={`/${locale}`} aria-label={SITE.name} className="flex min-h-11 items-center">
            <Wordmark />
          </Link>
          <div className="flex items-center gap-3 sm:gap-5">
            {/* Sur mobile, les liens passent dans le menu burger : l'en-tête n'a pas la place. */}
            <div className="flex items-center gap-5 max-sm:hidden">{links(nav)}</div>
            {/* Suspense : usePathname n'est pas connu au prérendu des pages dont le paramètre n'est pas listé (salon versus). */}
            <Suspense fallback={<LangLinks current={locale} rest="" />}>
              <LangSwitch current={locale} />
            </Suspense>
            <MobileMenu label={t.menu}>{links(nav)}</MobileMenu>
          </div>
        </header>
        {children}
        <footer className="mx-auto mt-auto flex w-full max-w-6xl flex-col gap-5 border-t border-line px-5 py-8 text-sm text-muted">
          <nav aria-label={t.footerNav} className="flex flex-wrap gap-x-6 gap-y-1">
            {infoPages.map((slug) => (
              <Link key={slug} href={`/${locale}/${slug}`} className="flex min-h-11 items-center transition hover:text-text">
                {pages[slug][locale].title}
              </Link>
            ))}
            <Link href={`/${locale}/feedback`} className="flex min-h-11 items-center transition hover:text-text">
              {t.feedbackTitle}
            </Link>
            <Link href={`/${locale}/account`} className="flex min-h-11 items-center transition hover:text-text">
              {t.accountNav}
            </Link>
            <CookieSettings lang={locale} />
          </nav>
          <p className="text-xs">
            {t.footer}{" "}
            <Link href={`/${locale}/about`} className="underline underline-offset-2 hover:text-text">
              {t.credits}
            </Link>
          </p>
        </footer>
        <CookieBanner lang={locale} />
        {/* usePathname : à envelopper sur les routes dynamiques (versus/[code]). */}
        <Suspense>
          <UpdateNotice id={`${changelog[0].date}:${changelog[0].title.en}`} title={changelog[0].title[locale]} lang={locale} />
        </Suspense>
        <Sync />
      </body>
    </html>
  );
}
