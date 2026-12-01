import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanByEditToken } from "@/lib/db/plans";
import { loadDashboardData } from "@/lib/dashboardData";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { sharedPlanMetadata } from "@/lib/og/metadata";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const detail = await getPlanByEditToken(token).catch(() => null);
  if (!detail) return { title: "Meehelpen aan een feest", robots: { index: false } };
  return sharedPlanMetadata(detail.plan, "helper", `Help mee: ${detail.plan.name || "Feestplanning"}`);
}

/** Helperlink: artikelen afvinken, status aanpassen en taken op je naam zetten. */
export default async function SamenPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const detail = await getPlanByEditToken(token);
  if (!detail) notFound();
  const safe = { ...detail, plan: { ...detail.plan, editToken: null } };
  return <Dashboard initial={safe} access="helper" linkToken={token} {...await loadDashboardData(detail)} />;
}
