import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWishlist } from "@/lib/db/wishlists";
import { forNameOf, isBringList, ownerView } from "@/lib/wishlist";
import { isWishlistOwner } from "@/lib/wishlistApi";
import { WishlistEditor } from "@/components/wishlist/WishlistEditor";

export const metadata: Metadata = { title: "Wenslijst beheren", robots: { index: false } };

export default async function WenslijstBeheerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = await getWishlist(id);
  if (!detail || !(await isWishlistOwner(id))) notFound();
  const view = ownerView(detail);
  const bring = isBringList(view.list);

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <Link href={bring ? "/wie-neemt-wat-mee" : "/wenslijst"} className="text-sm text-ink-muted hover:text-ink">
        ← {bring ? "Mijn meeneemlijsten" : "Mijn wenslijsten"}
      </Link>
      <p className="eyebrow mt-4">{bring ? "Wie neemt wat mee?" : `Wenslijst${forNameOf(view.list) ? ` voor ${forNameOf(view.list)}` : ""}`}</p>
      <h1 className="mt-2 text-4xl font-semibold">{view.list.title}</h1>
      <div className="mt-8">
        <WishlistEditor initial={view} />
      </div>
    </div>
  );
}
