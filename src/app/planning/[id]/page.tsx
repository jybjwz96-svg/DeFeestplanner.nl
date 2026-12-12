import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { getOwnerId, isOwner } from "@/lib/api";
import { getWishlist, listWishlists } from "@/lib/db/wishlists";
import { isRsvpList, planLists, rsvpWhen } from "@/lib/wishlist";
import { getPlan } from "@/lib/db/plans";
import { loadDashboardData } from "@/lib/dashboardData";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { getAccountId } from "@/lib/auth";
import { countPhotos, getReview, getWall } from "@/lib/db/account";
import { getPartyPage, listReminders } from "@/lib/db/accountExtra";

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
          <h1 className="mt-4 text-2xl font-semibold">Deze planning staat op een ander apparaat</h1>
          <p className="mt-2 text-ink-soft">
            Is hij van jou? Open Mijn planning op het apparaat waar je hem maakte en tik op &lsquo;Stuur naar mezelf&rsquo;. Wil je meehelpen? Vraag de organisator om de helperlink.
          </p>
          <Link href="/mijn-planning" className="btn btn-primary mt-6">
            Naar mijn planningen
          </Link>
        </div>
      </div>
    );
  }
  const data = await loadDashboardData(detail);
  // Lijsten die bij dit feest horen (wenslijst, meeneemlijst, aanmeldlijst), voor "Gasten en lijsten".
  const owner = await getOwnerId();
  const own = owner ? await listWishlists(owner).catch(() => []) : [];
  const relevant = own.filter((l) => l.planId === id || (isRsvpList(l) && !l.planId && !!detail.plan.date && rsvpWhen(l).date === detail.plan.date)).slice(0, 6);
  const details = (await Promise.all(relevant.map((l) => getWishlist(l.id).catch(() => null)))).filter((d) => d !== null);
  const lists = planLists(details, id, detail.plan.date);
  // Extra's met account (niet verplicht). Ontbreken de tabellen nog, dan gewoon "niet ingelogd".
  const loggedIn = !!(await getAccountId());
  const [wall, photoCount, review, page, reminders] = loggedIn
    ? await Promise.all([getWall(id).catch(() => null), countPhotos(id).catch(() => 0), getReview(id).catch(() => null), getPartyPage(id).catch(() => null), listReminders(owner!).catch(() => [])])
    : [null, 0, null, null, []];
  const account = { loggedIn, hasWall: !!wall, photoCount, review, hasPage: !!page, reminderCount: reminders.filter((r) => r.planId === id && !r.done).length };
  return <Dashboard initial={detail} access="eigenaar" {...data} lists={lists} isNew={nieuw === "1"} account={account} />;
}
