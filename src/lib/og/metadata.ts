import type { Metadata } from "next";
import type { Plan } from "@/lib/types";
import { planShareDescription } from "./shareImage";

/** Titel en beschrijving voor een gedeelde link (meekijken of meehelpen). Het plaatje komt uit opengraph-image.tsx. */
export function sharedPlanMetadata(plan: Plan, access: "kijker" | "helper", title: string): Metadata {
  const description = planShareDescription(plan, access);
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", siteName: "DeFeestplanners.nl", locale: "nl_NL" },
    twitter: { card: "summary_large_image", title, description },
  };
}
