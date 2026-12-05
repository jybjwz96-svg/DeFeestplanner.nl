import { GUIDES } from "@/data/guides";
import { OG_CONTENT_TYPE, OG_SIZE, renderShareImage } from "@/lib/og/shareImage";

export const alt = "Gids van DeFeestplanners.nl";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug);
  return renderShareImage({
    eyebrow: "Gids",
    title: g?.title ?? "Zo organiseer je een feest",
    facts: g ? [`${g.steps.length} stappen`, "Met gratis checklist"] : [],
    cta: "Lees de gids",
  });
}
