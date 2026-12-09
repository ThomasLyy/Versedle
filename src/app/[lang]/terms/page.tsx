import { lang } from "next/root-params";
import { InfoPage, infoMetadata } from "@/components/info-page";
import type { Locale } from "@/lib/i18n";

export async function generateMetadata() {
  return infoMetadata("terms", (await lang()) as Locale);
}

export default async function Page() {
  return <InfoPage slug="terms" lang={(await lang()) as Locale} />;
}
