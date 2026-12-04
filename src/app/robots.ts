import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Persoonlijke en technische pagina's horen niet in Google.
      disallow: ["/api/", "/beheer", "/planning/", "/samen/", "/gedeeld/", "/cadeaulijst/", "/wenslijst/", "/lootjes/bekijk", "/mijn-planning"],
    },
    sitemap: abs("/sitemap.xml"),
  };
}
