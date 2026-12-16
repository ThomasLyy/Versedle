import { lang } from "next/root-params";
import { AccountPanel } from "@/components/account";
import { PageHeader } from "@/components/ui";
import { dictionaries, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata() {
  const locale = (await lang()) as Locale;
  const t = dictionaries[locale];
  return {
    title: t.accountTitle,
    description: t.accountText,
    alternates: alternates(locale, "/account"),
    robots: { index: false },
  };
}

export default async function AccountPage() {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-12 pt-10 sm:pt-14">
      <PageHeader title={t.accountTitle} text={t.accountText} />
      <AccountPanel lang={locale} />
    </main>
  );
}
