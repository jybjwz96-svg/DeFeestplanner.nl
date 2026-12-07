import { PlanYourOwn } from "@/components/PlanYourOwn";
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
      <PlanYourOwn source="wenslijst" made={`Deze ${bring ? "lijst" : "wenslijst"} is gemaakt met De Feestplanners.`} />
    </div>
  );
}
