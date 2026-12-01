import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: { root: path.resolve(__dirname) },
  // Lettertypen voor de voorbeeldplaatjes (opengraph-image) meenemen naar de server.
  outputFileTracingIncludes: {
    "/opengraph-image": ["./assets/fonts/**/*"],
    "/**/opengraph-image": ["./assets/fonts/**/*"],
  },
};

export default nextConfig;
