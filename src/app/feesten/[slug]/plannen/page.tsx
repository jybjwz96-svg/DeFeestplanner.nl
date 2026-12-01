import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPartyType, listArticles, listCategories, listPartyTypes } from "@/lib/db/catalog";
import { Configurator } from "@/components/configurator/Configurator";

export async function generateStaticParams() {
  return (await listPartyTypes()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = (await getPartyType((await params).slug));
  return p ? { title: `${p.name} plannen` } : {};
}

export default async function PlannenPage({ params }: { params: Promise<{ slug: string }> }) {
  const party = (await getPartyType((await params).slug));
  if (!party) notFound();
  return <Configurator party={party} articles={(await listArticles())} categories={(await listCategories())} />;
}
