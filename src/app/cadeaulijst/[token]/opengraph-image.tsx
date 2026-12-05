import { getWishlistByToken } from "@/lib/db/wishlists";
import { forNameOf, isBringList } from "@/lib/wishlist";
import { OG_CONTENT_TYPE, OG_SIZE, renderShareImage } from "@/lib/og/shareImage";

export const alt = "Lijst op DeFeestplanners.nl";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** Voorbeeldplaatje voor een gedeelde wenslijst of meeneemlijst. */
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const d = await getWishlistByToken((await params).token).catch(() => null);
  if (!d) return renderShareImage({ eyebrow: "Wenslijst", title: "Kijk wat er op de lijst staat", facts: [], cta: "Open de lijst" });
  const bring = isBringList(d.list);
  const open = d.items.filter((i) => !i.claimed).length;
  return renderShareImage({
    eyebrow: bring ? "Wie neemt wat mee?" : `Wenslijst${forNameOf(d.list) ? ` voor ${forNameOf(d.list)}` : ""}`,
    title: d.list.title,
    facts: d.items.length ? [`Nog ${open} van de ${d.items.length} vrij`] : [],
    cta: bring ? "Kies wat jij meeneemt" : "Kies een cadeau",
  });
}
