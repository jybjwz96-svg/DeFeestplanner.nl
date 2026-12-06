import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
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
