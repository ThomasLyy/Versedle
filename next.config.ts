import type { NextConfig } from "next";

// Pages prérendues : pas de nonce possible, d'où 'unsafe-inline' pour les scripts d'hydratation de Next.
// Polices et portraits sont servis par le site : tout se limite à 'self', sauf Google Analytics quand il est configuré.
// Domaines : https://developers.google.com/tag-platform/security/guides/csp
const ga = (hosts: string) => (process.env.NEXT_PUBLIC_GA_ID ? ` ${hosts}` : "");
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}${ga("https://*.googletagmanager.com")}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data:${ga("https://*.google-analytics.com https://*.googletagmanager.com")}`,
  "font-src 'self'",
  `connect-src 'self'${ga("https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com")}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Serveur Node autonome (.next/standalone) : c'est lui que l'image Docker lance sur Scaleway.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Une seule adresse publique : www.versedle.net renvoie vers versedle.net.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.versedle.net" }],
        destination: "https://versedle.net/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Portraits : nom de fichier tiré de l'image source, presque jamais modifiés. Sans ça, revérifiés à chaque visite.
        source: "/characters/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
