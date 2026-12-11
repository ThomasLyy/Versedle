import { lang } from "next/root-params";
import { FeedbackForm } from "@/components/feedback-form";
import { BackLink, PageHeader } from "@/components/ui";
import { games } from "@/games";
import { localize } from "@/lib/game";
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
      <BackLink href={`/${locale}`}>{t.home}</BackLink>
      <PageHeader title={t.feedbackTitle} text={t.feedbackText} />
      <FeedbackForm lang={locale} universes={games.map((g) => localize(g.title, locale))} />
    </main>
  );
}
