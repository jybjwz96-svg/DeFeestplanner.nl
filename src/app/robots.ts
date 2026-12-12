import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Persoonlijke pagina's (planning, lijsten) hebben zelf "noindex". Die blokkeren we hier niet,
      // anders kan WhatsApp er geen voorbeeldplaatje van maken.
      disallow: ["/api/", "/beheer", "/account", "/vriend/"],
    },
    sitemap: abs("/sitemap.xml"),
  };
}
