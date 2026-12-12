import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Verberg welke software de site draait (scheelt gericht zoeken naar zwakke plekken).
  poweredByHeader: false,
  // Standaard beveiligingsinstellingen voor elke pagina. Bewust zonder strenge CSP (die kan scripts breken).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Niet in een andere site te verstoppen (clickjacking).
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Browser mag het bestandstype niet raden.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Externe winkels zien alleen het domein, nooit de volledige link (met geheime tokens).
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Geen toegang tot microfoon, locatie of betalen. Camera alleen voor de site zelf (fotomuur).
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=(), usb=()" },
        ],
      },
    ];
  },
  // Toon de "Beste bij bol"-knop alleen als de bol-sleutels in Netlify staan (zie src/lib/bolCatalog.ts).
  env: { NEXT_PUBLIC_BOL_TOP: process.env.BOL_CLIENT_ID && process.env.BOL_CLIENT_SECRET ? "1" : "" },
  turbopack: { root: path.resolve(__dirname) },
  // Lettertypen voor de voorbeeldplaatjes (opengraph-image) meenemen naar de server.
  outputFileTracingIncludes: {
    "/opengraph-image": ["./assets/fonts/**/*"],
    "/**/opengraph-image": ["./assets/fonts/**/*"],
  },
};

export default nextConfig;
