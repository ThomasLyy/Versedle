import { lang } from "next/root-params";
import { InfoPage, infoMetadata } from "@/components/info-page";
import type { Locale } from "@/lib/i18n";

export async function generateMetadata() {
  return infoMetadata("updates", (await lang()) as Locale);
}

export default async function Page() {
  return <InfoPage slug="updates" lang={(await lang()) as Locale} />;
}
