import { Suspense } from "react";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/ui";
import { VersusRoom } from "@/components/versus";
import { dictionaries, type Locale } from "@/lib/i18n";
import { isCode } from "@/lib/versus";
import { versusUniverses } from "@/lib/versus-universes";

export async function generateMetadata() {
  const t = dictionaries[(await lang()) as Locale];
  // Salon privé : pas d'indexation.
  return { title: t.versusTitle, description: t.versusText, robots: { index: false } };
}

export default async function VersusRoomPage({ params }: PageProps<"/[lang]/versus/[code]">) {
  const locale = (await lang()) as Locale; // validé par le layout
  const t = dictionaries[locale];
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pb-12 pt-6">
      <BackLink href={`/${locale}/versus`}>{t.versusTitle}</BackLink>
      <Suspense fallback={<div aria-hidden className="h-96 bg-surface" />}>
        <Room params={params} locale={locale} />
      </Suspense>
    </main>
  );
}

async function Room({ params, locale }: { params: PageProps<"/[lang]/versus/[code]">["params"]; locale: Locale }) {
  const { code } = await params;
  if (!isCode(code)) notFound();
  return <VersusRoom code={code} lang={locale} universes={versusUniverses(locale)} />;
}
