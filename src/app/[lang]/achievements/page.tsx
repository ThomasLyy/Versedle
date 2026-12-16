import { lang } from "next/root-params";
import { AchievementList } from "@/components/achievements";
import { PageHeader } from "@/components/ui";
import { achievementUniverses } from "@/games";
import { dictionaries, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata() {
  const locale = (await lang()) as Locale;
  const t = dictionaries[locale];
  return { title: t.achievementsTitle, description: t.achievementsText, alternates: alternates(locale, "/achievements") };
}

export default async function AchievementsPage() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-12 pt-10 sm:pt-14">
      <PageHeader title={t.achievementsTitle} text={t.achievementsText} />
      <AchievementList universes={achievementUniverses} lang={locale} />
    </main>
  );
}
