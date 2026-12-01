import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanByShareToken } from "@/lib/db/plans";
import { loadDashboardData } from "@/lib/dashboardData";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { sharedPlanMetadata } from "@/lib/og/metadata";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const detail = await getPlanByShareToken(token).catch(() => null);
  if (!detail) return { title: "Gedeelde feestplanning", robots: { index: false } };
  return sharedPlanMetadata(detail.plan, "kijker", `${detail.plan.name || "Feestplanning"}`);
}

/** Meekijklink: alleen lezen. */
export default async function GedeeldPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const detail = await getPlanByShareToken(token);
  if (!detail) notFound();
  const safe = { ...detail, plan: { ...detail.plan, editToken: null } };
  return <Dashboard initial={safe} access="kijker" linkToken={token} {...await loadDashboardData(detail)} />;
}
