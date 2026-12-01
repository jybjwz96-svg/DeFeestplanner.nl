import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanByEditToken } from "@/lib/db/plans";
import { loadDashboardData } from "@/lib/dashboardData";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const metadata: Metadata = { title: "Meehelpen aan een feest", robots: { index: false } };

/** Helperlink: artikelen afvinken, status aanpassen en taken op je naam zetten. */
export default async function SamenPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const detail = await getPlanByEditToken(token);
  if (!detail) notFound();
  const safe = { ...detail, plan: { ...detail.plan, editToken: null } };
  return <Dashboard initial={safe} access="helper" linkToken={token} {...await loadDashboardData(detail)} />;
}
