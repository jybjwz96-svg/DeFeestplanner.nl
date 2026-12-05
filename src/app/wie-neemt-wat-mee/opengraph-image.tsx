import { OG_CONTENT_TYPE, OG_SIZE, renderShareImage } from "@/lib/og/shareImage";

export const alt = "Wie neemt wat mee? op DeFeestplanners.nl";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderShareImage({ eyebrow: "Gratis meeneemlijst", title: "Wie neemt wat mee?", facts: ["Gasten kiezen zelf", "Niets dubbel", "Zonder account"], cta: "Maak je lijst" });
}
