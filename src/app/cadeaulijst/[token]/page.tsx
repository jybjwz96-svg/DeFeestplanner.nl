import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { notFound, redirect } from "next/navigation";
import { Sparkles } from "lucide-react";
import { getWishlistByToken } from "@/lib/db/wishlists";
import { RSVP_PATH, forNameOf, isBringList, isRsvpList, publicView } from "@/lib/wishlist";
import { WishlistGuest } from "@/components/wishlist/WishlistGuest";

export const metadata: Metadata = { title: "Wenslijst", robots: { index: false } };

/** Deellink voor gasten: wensen bekijken en afstrepen wat je koopt. */
export default async function CadeaulijstPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const detail = await getWishlistByToken(token);
  if (!detail) notFound();
  if (isRsvpList(detail.list)) redirect(RSVP_PATH(token));
  const view = publicView(detail);
  const bring = isBringList(view);

  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">{bring ? "Wie neemt wat mee?" : `Wenslijst${forNameOf(view) ? ` voor ${forNameOf(view)}` : ""}`}</p>
      <h1 className="mt-2 text-4xl font-semibold">{view.title}</h1>
      <div className="mt-8">
        <WishlistGuest token={token} initial={view} />
      </div>
      <div className="mt-10 rounded-3xl bg-sand-50 p-6 text-center">
        <p className="text-sm text-ink-soft">Deze {bring ? "lijst" : "wenslijst"} is gemaakt met DeFeestplanners.nl</p>
        <Link href="/?utm_source=wenslijst&utm_medium=delen" className="btn btn-primary mt-3">
          <Sparkles className="h-4 w-4" /> Plan ook jouw feest
        </Link>
      </div>
    </div>
  );
}
