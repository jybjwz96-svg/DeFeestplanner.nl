import { PARTY_TYPES } from "@/data/partyTypes";
import { OG_CONTENT_TYPE, OG_SIZE, renderShareImage } from "@/lib/og/shareImage";

export const alt = "Feest plannen met DeFeestplanners.nl";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return PARTY_TYPES.map((p) => ({ slug: p.slug }));
}

/** Voorbeeldplaatje per feest, voor WhatsApp en sociale media. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PARTY_TYPES.find((x) => x.slug === slug);
  return renderShareImage({
    eyebrow: "Gratis checklist en planning",
    title: p ? `${p.name} organiseren` : "Feest organiseren",
    facts: ["Checklist op maat", "Takenlijst", "Ideeën en spelletjes"],
    cta: "Plan je feest",
  });
}
