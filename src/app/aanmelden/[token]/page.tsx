import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Sparkles } from "lucide-react";
import { getWishlistByToken } from "@/lib/db/wishlists";
import { isRsvpList, rsvpPublicView } from "@/lib/wishlist";
import { formatDateNl } from "@/lib/invitation";
import { Countdown } from "@/components/Countdown";
import { RsvpGuest } from "@/components/rsvp/RsvpGuest";

export const metadata: Metadata = { title: "Laat weten of je komt", robots: { index: false } };

/** Deellink voor gasten: aanmelden of afmelden voor het feest. */
export default async function AanmeldenPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const detail = await getWishlistByToken(token);
  if (!detail || !isRsvpList(detail.list)) notFound();
  const view = rsvpPublicView(detail);

  return (
    <div className="container-page max-w-2xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Je bent uitgenodigd</p>
      <h1 className="mt-2 text-4xl font-semibold">{view.title}</h1>
      {view.date && <p className="mt-2 text-lg text-ink-soft first-letter:uppercase">{formatDateNl(view.date)}</p>}
      {view.date && <Countdown date={view.date} className="mt-4 inline-block" />}
      <div className="mt-6">
        <RsvpGuest token={token} initial={view} />
      </div>
      <div className="mt-10 rounded-3xl bg-sand-50 p-6 text-center">
        <p className="text-sm text-ink-soft">Deze uitnodiging is gemaakt met DeFeestplanners.nl</p>
        <Link href="/uitnodiging?utm_source=aanmelden&utm_medium=delen" className="btn btn-primary mt-3">
          <Sparkles className="h-4 w-4" /> Maak ook een uitnodiging
        </Link>
      </div>
    </div>
  );
}
