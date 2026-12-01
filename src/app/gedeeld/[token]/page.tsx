import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanByShareToken } from "@/lib/db/plans";
import { getPartyType, listArticles, listCategories } from "@/lib/db/catalog";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const metadata: Metadata = { title: "Gedeelde feestplanning", robots: { index: false } };

export default async function GedeeldPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const detail = (await getPlanByShareToken(token));
  if (!detail) notFound();
  const party = detail.plan.partyType ? (await getPartyType(detail.plan.partyType)) : null;
  return <Dashboard initial={detail} readOnly articles={(await listArticles())} categories={(await listCategories())} party={party} />;
}
