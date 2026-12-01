import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Plus, Users, Wand2 } from "lucide-react";
import { getOwnerId } from "@/lib/api";
import { listPlansForOwner } from "@/lib/db/plans";
import { listPartyTypes } from "@/lib/db/catalog";
import { formatDate } from "@/lib/planner/tasks";
import { euro } from "@/lib/planner/quantity";
import { PartyVisual } from "@/components/Visuals";

export const metadata: Metadata = { title: "Mijn planning", robots: { index: false } };

export default async function MijnPlanningPage() {
  const owner = await getOwnerId();
  const plans = owner ? (await listPlansForOwner(owner)) : [];
  const parties = new Map((await listPartyTypes()).map((p) => [p.slug, p]));

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Mijn planning</p>
          <h1 className="mt-2 text-4xl font-semibold">Mijn feesten</h1>
          <p className="mt-2 max-w-xl text-ink-soft">Al je planningen op één plek. Ze worden bewaard in deze browser; deel een planning via de deellink om anderen mee te laten kijken.</p>
        </div>
        <Link href="/feesten" className="btn btn-primary self-start">
          <Plus className="h-4 w-4" /> Nieuw feest plannen
        </Link>
      </div>

      {plans.length === 0 ? (
        <div className="card mt-10 grid gap-8 p-8 text-center sm:p-14">
          <div>
            <h2 className="text-2xl font-semibold">Je hebt nog geen feest gepland</h2>
            <p className="mx-auto mt-2 max-w-md text-ink-soft">Kies een standaardfeest of beschrijf je eigen idee. Binnen een paar minuten heb je een complete planning.</p>
          </div>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/feesten" className="btn btn-primary">
              Kies een standaardfeest <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/eigen-feest" className="btn btn-secondary">
              <Wand2 className="h-4 w-4" /> Eigen feest samenstellen
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {plans.map(({ plan, estimated, itemCount, itemsChecked, taskCount, tasksDone }) => {
            const party = plan.partyType ? parties.get(plan.partyType) : undefined;
            const progress = taskCount + itemCount ? Math.round(((tasksDone + itemsChecked) / (taskCount + itemCount)) * 100) : 0;
            return (
              <li key={plan.id}>
                <Link href={`/planning/${plan.id}`} className="card group flex gap-5 p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
                  <PartyVisual
                    theme={party?.theme ?? { from: "#F6E1D4", to: "#E3EADB", accent: "#C2643C" }}
                    icon={party?.icon ?? "Sparkles"}
                    name={plan.name}
                    className="h-20 w-20 shrink-0 rounded-2xl"
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{party?.name ?? "Eigen feest"}</p>
                    <h2 className="truncate text-xl font-semibold group-hover:text-accent">{plan.name}</h2>
                    <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-ink-soft">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" /> {plan.date ? formatDate(plan.date, { day: "numeric", month: "long", year: "numeric" }) : "geen datum"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" /> {plan.guests}
                      </span>
                      <span>
                        {euro(Math.round(estimated))}
                        {plan.budget > 0 && ` / ${euro(plan.budget)}`}
                      </span>
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand-100">
                        <div className="h-full rounded-full bg-sage" style={{ width: `${progress}%` }} />
                      </div>
                      <span className="text-xs text-ink-muted">{progress}% klaar</span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
