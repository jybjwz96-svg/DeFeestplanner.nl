import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHOP_GUIDES, shopGuideBySlug, shopGuidePath } from "@/data/shopGuides";
import { shopGuidePhoto } from "@/data/shopGuidePhotos";
import { ShopGuideView } from "@/components/shopguide/ShopGuideView";

export function generateStaticParams() {
  return SHOP_GUIDES.filter((g) => g.kind === "feestdag").map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = shopGuideBySlug("feestdag", (await params).slug);
  if (!g) return {};
  const ph = shopGuidePhoto(g.slug);
  return { title: g.title, description: g.description, alternates: { canonical: shopGuidePath(g) }, openGraph: { title: g.title, description: g.description, type: "article", siteName: "De Feestplanners", locale: "nl_NL", ...(ph ? { images: [{ url: ph.src, alt: ph.alt }] } : {}) } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const g = shopGuideBySlug("feestdag", (await params).slug);
  if (!g) notFound();
  return <ShopGuideView g={g} />;
}
