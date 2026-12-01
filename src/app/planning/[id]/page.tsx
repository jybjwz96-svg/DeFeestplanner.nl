import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { isOwner } from "@/lib/api";
import { getPlan } from "@/lib/db/plans";
import { loadDashboardData } from "@/lib/dashboardData";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const metadata: Metadata = { title: "Mijn feestplanning", robots: { index: false } };

export default async function PlanningPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ nieuw?: string }> }) {
  const { id } = await params;
  const { nieuw } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const detail = await getPlan(id);
  if (!detail) notFound();
  if (!(await isOwner(id))) {
    return (
      <div className="container-page py-20">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-ink-muted" />
          <h1 className="mt-4 text-2xl font-semibold">Deze planning is van iemand anders</h1>
          <p className="mt-2 text-ink-soft">
            Je kunt een planning alleen beheren in de browser waarin hij is gemaakt. Wil je meehelpen? Vraag de organisator om de helperlink.
          </p>
          <Link href="/mijn-planning" className="btn btn-primary mt-6">
            Naar mijn planningen
          </Link>
        </div>
      </div>
    );
  }
  const data = await loadDashboardData(detail);
  return <Dashboard initial={detail} access="eigenaar" {...data} isNew={nieuw === "1"} />;
}
