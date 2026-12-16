import { lang } from "next/root-params";
import { PageHeader } from "@/components/ui";
import { VersusLobby } from "@/components/versus";
import { dictionaries, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import { versusUniverses } from "@/lib/versus-universes";

export async function generateMetadata() {
  const locale = (await lang()) as Locale;
  const t = dictionaries[locale];
  return { title: t.versusTitle, description: t.versusText, alternates: alternates(locale, "/versus") };
}

export default async function VersusPage() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-12 pt-10 sm:pt-14">
      <PageHeader title={t.versusTitle} text={t.versusText} />
      <VersusLobby universes={versusUniverses(locale)} lang={locale} />
    </main>
  );
}
