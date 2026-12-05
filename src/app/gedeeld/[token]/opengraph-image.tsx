import { getPlanByShareToken } from "@/lib/db/plans";
import { OG_CONTENT_TYPE, OG_SIZE, planShareCard, renderShareImage } from "@/lib/og/shareImage";

export const alt = "Voorbeeld van de feestplanning op DeFeestplanners.nl";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** Voorbeeldplaatje voor WhatsApp en sociale media. */
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const detail = await getPlanByShareToken(token).catch(() => null);
  if (!detail) return renderShareImage(SITE_CARD);
  return renderShareImage(planShareCard(detail.plan, "kijker"));
}

const SITE_CARD = { eyebrow: "Jouw feest. Onze planning.", title: "Feestplanning", facts: [], cta: "Open de planning" };
