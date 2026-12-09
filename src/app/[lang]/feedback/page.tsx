import Link from "next/link";
import { lang } from "next/root-params";
import { FeedbackForm } from "@/components/feedback-form";
import { games } from "@/games";
import { dictionaries, type Locale } from "@/lib/i18n";

export async function generateMetadata() {
  const t = dictionaries[(await lang()) as Locale];
  return { title: t.feedbackTitle, description: t.feedbackText };
}

export default async function FeedbackPage() {
  const locale = (await lang()) as Locale;
  const t = dictionaries[locale];
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 pb-8 pt-6">
      <Link href={`/${locale}`} className="flex min-h-11 w-fit items-center text-sm font-semibold uppercase tracking-wide text-muted transition hover:text-text">
        {t.backHome}
      </Link>
      <header className="flex flex-col gap-4">
        <h1 className="headline text-6xl sm:text-7xl">{t.feedbackTitle}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">{t.feedbackText}</p>
      </header>
      <FeedbackForm lang={locale} universes={games.map((g) => g.title)} />
    </main>
  );
}
