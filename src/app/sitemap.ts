import type { MetadataRoute } from "next";
import { games } from "@/games";
import { locales } from "@/lib/i18n";
import { infoPages } from "@/lib/pages";
import { alternates } from "@/lib/seo";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/games",
    "/collection",
    "/achievements",
    "/versus",
    ...games.flatMap(({ slug }) => [`/${slug}`, `/${slug}/archive`, `/${slug}/collection`, `/${slug}/leaderboard`]),
    ...infoPages.map((slug) => `/${slug}`),
    "/feedback",
  ];
  return paths.flatMap((path) =>
    locales.map((lang) => {
      const { canonical, languages } = alternates(lang, path);
      return {
        url: SITE.url + canonical,
        alternates: { languages: Object.fromEntries(Object.entries(languages).map(([l, p]) => [l, SITE.url + p])) },
      };
    }),
  );
}
