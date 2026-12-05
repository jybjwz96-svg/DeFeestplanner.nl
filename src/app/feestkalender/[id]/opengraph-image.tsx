import { OCCASIONS } from "@/data/seasons";
import { OG_CONTENT_TYPE, OG_SIZE, renderShareImage } from "@/lib/og/shareImage";

export const alt = "Feestkalender van DeFeestplanners.nl";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return OCCASIONS.map((o) => ({ id: o.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = OCCASIONS.find((x) => x.id === id);
  return renderShareImage({
    eyebrow: "Feestkalender",
    title: o ? `${o.name}: tips en planning` : "Feestkalender",
    facts: ["Wat regel je wanneer", "Handige tips", "Checklist"],
    cta: "Bekijk de tips",
  });
}
