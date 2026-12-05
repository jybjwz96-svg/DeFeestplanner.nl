import { OG_CONTENT_TYPE, OG_SIZE, renderShareImage } from "@/lib/og/shareImage";

export const alt = "DeFeestplanners.nl – Jouw feest. Onze planning.";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** Standaard voorbeeldplaatje voor alle pagina's van de site. */
export default async function Image() {
  return renderShareImage({
    eyebrow: "Jouw feest. Onze planning.",
    title: "Plan elk feest van begin tot eind",
    facts: ["Checklist", "Boodschappen", "Takenlijst", "Samen plannen"],
    cta: "Begin met plannen",
  });
}
