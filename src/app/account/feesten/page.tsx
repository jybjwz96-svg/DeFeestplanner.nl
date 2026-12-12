import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/SmartLink";
import { CalendarDays, Camera, Globe, Users } from "lucide-react";
import { getAccountId } from "@/lib/auth";
import { photoCounts } from "@/lib/db/account";
import { loadAccountPlans } from "@/lib/accountData";
import { progress, splitPlans } from "@/lib/accountOverview";
import { formatDate } from "@/lib/planner/tasks";
import { todayInNL } from "@/lib/today";
import { PartyVisual } from "@/components/Visuals";
import { AccountHeader } from "@/components/account/AccountNav";
import { RepeatButton } from "@/components/account/RepeatButton";

export const metadata: Metadata = { title: "Mijn feesten en feestarchief", robots: { index: false } };

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const FALLBACK = { from: "#F6E1D4", to: "#E3EADB", accent: "#C2643C" };

export default async function MijnFeestenPage() {
  const id = await getAccountId();
  if (!id) redirect("/inloggen?terug=/account/feesten");
  const { plans, reviews, parties } = await loadAccountPlans(id);
  const { upcoming, finished } = splitPlans(plans, reviews, iso(todayInNL()));
  const counts = await photoCounts(finished.map((p) => p.plan.id)).catch(() => ({}) as Record<string, number>);

  return (
    <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
      <AccountHeader title="Mijn feesten" intro="Je lopende planningen en je feestarchief. Herhaal een feest met één tik: datum, leeftijd, spullen, taken en tips staan meteen klaar." />

      <section className="mt-6">
        <h2 className="font-sans text-lg font-semibold tracking-normal">Lopende planningen ({upcoming.length})</h2>
        {upcoming.length ? (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {upcoming.map((p) => (
              <li key={p.plan.id}>
                <Link href={`/planning/${p.plan.id}`} className="card flex items-center gap-3 p-4 hover:-translate-y-0.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{p.plan.name}</span>
                    <span className="text-xs text-ink-muted">{p.plan.date ? formatDate(p.plan.date, { day: "numeric", month: "long", year: "numeric" }) : "nog geen datum"}</span>
                  </span>
                  <span className="rounded-full bg-sage-soft px-2.5 py-1 text-xs font-semibold text-sage">{progress(p)}% klaar</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-soft">
            Geen lopende planningen.{" "}
            <Link href="/feesten" className="font-semibold text-accent underline">
              Plan een feest
            </Link>
          </p>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-sans text-lg font-semibold tracking-normal">📚 Feestarchief ({finished.length})</h2>
        <p className="mt-1 text-sm text-ink-soft">Feesten waarvan de datum voorbij is of die je als afgerond hebt gemarkeerd.</p>
        {finished.length ? (
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {finished.map(({ plan }) => {
              const party = plan.partyType ? parties.get(plan.partyType) : undefined;
              const r = reviews[plan.id];
              const photos = counts[plan.id] ?? 0;
              return (
                <li key={plan.id} className="card overflow-hidden">
                  <PartyVisual theme={party?.theme ?? FALLBACK} icon={party?.icon ?? "Sparkles"} imageUrl={party?.imageUrl} name={plan.name} className="h-24 w-full" size="sm" sizes="(min-width: 640px) 50vw, 100vw" />
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-sans text-lg font-semibold tracking-normal">{plan.name}</h3>
                        <p className="flex flex-wrap items-center gap-x-3 text-xs text-ink-muted">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="h-3 w-3" /> {plan.date ? formatDate(plan.date, { day: "numeric", month: "long", year: "numeric" }) : "geen datum"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" /> {plan.guests} gasten
                          </span>
                        </p>
                      </div>
                      {r?.rating ? <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-sm font-semibold text-accent-dark">⭐ {r.rating}</span> : null}
                    </div>
                    {(r?.good || r?.better || r?.notes) && (
                      <dl className="mt-3 space-y-1.5 text-sm">
                        {r.good && (
                          <div>
                            <dt className="inline font-semibold">Ging goed: </dt>
                            <dd className="inline text-ink-soft">{r.good}</dd>
                          </div>
                        )}
                        {r.better && (
                          <div>
                            <dt className="inline font-semibold">Volgende keer: </dt>
                            <dd className="inline text-ink-soft">{r.better}</dd>
                          </div>
                        )}
                        {r.notes && (
                          <div>
                            <dt className="inline font-semibold">Herinneringen: </dt>
                            <dd className="inline text-ink-soft">{r.notes}</dd>
                          </div>
                        )}
                      </dl>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <RepeatButton planId={plan.id} label="Herhaal volgend jaar" />
                      <Link href={`/planning/${plan.id}`} className="btn btn-ghost btn-sm">
                        {r ? "Terugblik" : "Terugblik invullen"}
                      </Link>
                      {photos > 0 && (
                        <Link href={`/planning/${plan.id}/fotos`} className="btn btn-ghost btn-sm">
                          <Camera className="h-4 w-4" /> {photos} foto&apos;s
                        </Link>
                      )}
                      <Link href={`/planning/${plan.id}/feestpagina`} className="btn btn-ghost btn-sm px-2.5" aria-label="Feestpagina">
                        <Globe className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 rounded-2xl border border-dashed border-sand-300 p-6 text-center text-sm text-ink-soft">
            Nog geen afgeronde feesten. Na je feest komt het hier vanzelf te staan, met je cijfer, tips en foto&apos;s.
          </p>
        )}
        <p className="mt-3 text-xs text-ink-muted">Foto&apos;s van de fotomuur blijven 30 dagen bewaard. Download ze op tijd als je ze wilt houden.</p>
      </section>
    </div>
  );
}
