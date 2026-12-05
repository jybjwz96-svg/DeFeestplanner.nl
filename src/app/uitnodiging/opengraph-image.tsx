import { OG_CONTENT_TYPE, OG_SIZE, renderShareImage } from "@/lib/og/shareImage";

export const alt = "Uitnodiging maken op DeFeestplanners.nl";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderShareImage({ eyebrow: "Gratis uitnodiging", title: "Maak je uitnodiging in 1 minuut", facts: ["In de stijl van je feest", "Delen via WhatsApp"], cta: "Maak je uitnodiging" });
}
