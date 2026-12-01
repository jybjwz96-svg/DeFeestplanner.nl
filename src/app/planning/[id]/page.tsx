import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { getOwnerId } from "@/lib/api";
import { getPlan, getPlanOwner } from "@/lib/db/plans";
import { getPartyType, listArticles, listCategories } from "@/lib/db/catalog";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const metadata: Metadata = { title: "Mijn feestplanning", robots: { index: false } };

export default async function PlanningPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ nieuw?: string }> }) {
  const { id } = await params;
  const { nieuw } = await searchParams;
  const detail = (await getPlan(id));
  if (!detail) notFound();
  const me = await getOwnerId();
  if (!me || me !== (await getPlanOwner(id))) {
    return (
      <div className="container-page py-20">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-ink-muted" />
          <h1 className="mt-4 text-2xl font-semibold">Deze planning is van iemand anders</h1>
          <p className="mt-2 text-ink-soft">
            Je kunt een planning alleen bewerken in de browser waarin hij is gemaakt. Vraag de organisator om de deellink als je wilt meekijken.
          </p>
          <Link href="/mijn-planning" className="btn btn-primary mt-6">
            Naar mijn planningen
          </Link>
        </div>
      </div>
    );
  }
  const party = detail.plan.partyType ? (await getPartyType(detail.plan.partyType)) : null;
  return <Dashboard initial={detail} readOnly={false} articles={(await listArticles())} categories={(await listCategories())} party={party} isNew={nieuw === "1"} />;
}
