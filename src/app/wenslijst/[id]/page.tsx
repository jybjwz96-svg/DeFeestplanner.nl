import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWishlist } from "@/lib/db/wishlists";
import { ownerView } from "@/lib/wishlist";
import { isWishlistOwner } from "@/lib/wishlistApi";
import { WishlistEditor } from "@/components/wishlist/WishlistEditor";

export const metadata: Metadata = { title: "Wenslijst beheren", robots: { index: false } };

export default async function WenslijstBeheerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = await getWishlist(id);
  if (!detail || !(await isWishlistOwner(id))) notFound();
  const view = ownerView(detail);

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <Link href="/wenslijst" className="text-sm text-ink-muted hover:text-ink">
        ← Mijn wenslijsten
      </Link>
      <p className="eyebrow mt-4">Wenslijst{view.list.forName ? ` voor ${view.list.forName}` : ""}</p>
      <h1 className="mt-2 text-4xl font-semibold">{view.list.title}</h1>
      <div className="mt-8">
        <WishlistEditor initial={view} />
      </div>
    </div>
  );
}
