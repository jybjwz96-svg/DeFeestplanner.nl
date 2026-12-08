import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { notFound } from "next/navigation";
import { getWishlist } from "@/lib/db/wishlists";
import { forNameOf, isBringList, isRsvpList, ownerView } from "@/lib/wishlist";
import { isWishlistOwner } from "@/lib/wishlistApi";
import { WishlistEditor } from "@/components/wishlist/WishlistEditor";
import { RsvpHost } from "@/components/rsvp/RsvpHost";
import { parseAge } from "@/lib/giftIdeas";

export const metadata: Metadata = { title: "Wenslijst beheren", robots: { index: false } };

export default async function WenslijstBeheerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ leeftijd?: string | string[] }> }) {
  const { id } = await params;
  const { leeftijd } = await searchParams;
  const detail = await getWishlist(id);
  if (!detail || !(await isWishlistOwner(id))) notFound();
  const view = ownerView(detail);
  const bring = isBringList(view.list);

  if (isRsvpList(detail.list)) {
    return (
      <div className="container-page pt-8 pb-12 sm:pt-12">
        <Link href="/uitnodiging" className="text-sm text-ink-muted hover:text-ink">
          ← Uitnodiging
        </Link>
        <p className="eyebrow mt-4">Wie komen er?</p>
        <h1 className="mt-2 text-4xl font-semibold">{detail.list.title}</h1>
        <div className="mt-6">
          <RsvpHost initial={detail} />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <Link href={bring ? "/wie-neemt-wat-mee" : "/wenslijst"} className="text-sm text-ink-muted hover:text-ink">
        ← {bring ? "Mijn meeneemlijsten" : "Mijn wenslijsten"}
      </Link>
      <p className="eyebrow mt-4">{bring ? "Wie neemt wat mee?" : `Wenslijst${forNameOf(view.list) ? ` voor ${forNameOf(view.list)}` : ""}`}</p>
      <h1 className="mt-2 text-4xl font-semibold">{view.list.title}</h1>
      <div className="mt-8">
        <WishlistEditor initial={view} initialAge={parseAge(typeof leeftijd === "string" ? leeftijd : null)} />
      </div>
    </div>
  );
}
