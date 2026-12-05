import { getWishlistByToken } from "@/lib/db/wishlists";
import { formatDateNl } from "@/lib/invitation";
import { isRsvpList, rsvpPublicView } from "@/lib/wishlist";
import { OG_CONTENT_TYPE, OG_SIZE, renderShareImage } from "@/lib/og/shareImage";

export const alt = "Laat weten of je komt";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** Voorbeeldplaatje voor de aanmeldlink in WhatsApp. */
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const d = await getWishlistByToken((await params).token).catch(() => null);
  if (!d || !isRsvpList(d.list)) return renderShareImage({ eyebrow: "Je bent uitgenodigd", title: "Laat weten of je komt", facts: [], cta: "Ik kom / ik kan niet" });
  const v = rsvpPublicView(d);
  return renderShareImage({
    eyebrow: "Je bent uitgenodigd",
    title: v.title,
    facts: [v.date && formatDateNl(v.date), v.persons ? `${v.persons} aangemeld` : ""].filter(Boolean),
    cta: "Laat weten of je komt",
  });
}
