import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/SmartLink";
import { CalendarPlus } from "lucide-react";
import { getAccountId } from "@/lib/auth";
import { listPeople } from "@/lib/db/account";
import { listReminders } from "@/lib/db/accountExtra";
import { loadAccountPlans } from "@/lib/accountData";
import { agendaItems } from "@/lib/accountAgenda";
import { formatDate } from "@/lib/planner/tasks";
import { todayInNL } from "@/lib/today";
import { AccountHeader } from "@/components/account/AccountNav";

export const metadata: Metadata = { title: "Mijn feestagenda", robots: { index: false } };

const STYLE = {
  feest: { emoji: "🎉", cls: "bg-accent-soft text-accent-dark", label: "Feest" },
  verjaardag: { emoji: "🎂", cls: "bg-[#fdeccf] text-[#8a5a00]", label: "Verjaardag" },
  herinnering: { emoji: "⏰", cls: "bg-sage-soft text-sage", label: "Herinnering" },
} as const;

export default async function AgendaPage() {
  const id = await getAccountId();
  if (!id) redirect("/inloggen?terug=/account/agenda");
  const today = todayInNL();
  const [{ plans }, reminders, people] = await Promise.all([loadAccountPlans(id), listReminders(id).catch(() => []), listPeople(id).catch(() => [])]);
  const items = agendaItems(
    plans.map((p) => ({ id: p.plan.id, name: p.plan.name, date: p.plan.date })),
    reminders,
    people,
    today,
  );
  const months = new Map<string, typeof items>();
  for (const it of items) {
    const key = it.date.slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), it]);
  }
  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <AccountHeader title="Mijn feestagenda" intro="Je feesten, herinneringen en verjaardagen van het komende jaar op één tijdlijn." />
      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-sand-100 p-4">
        <a href="/api/account/agenda" className="btn btn-primary btn-sm">
          <CalendarPlus className="h-4 w-4" /> Zet alles in mijn agenda
        </a>
        <p className="flex-1 text-xs text-ink-soft">Werkt met de agenda op iPhone, Android en Outlook. Verjaardagen komen elk jaar terug, met een seintje vooraf.</p>
      </div>
      {items.length ? (
        [...months.entries()].map(([month, list]) => (
          <section key={month} className="mt-6">
            <h2 className="font-sans text-lg font-semibold capitalize tracking-normal">{formatDate(`${month}-15`, { month: "long", year: "numeric" })}</h2>
            <ul className="mt-2 space-y-2">
              {list.map((it) => {
                const s = STYLE[it.kind];
                return (
                  <li key={it.key}>
                    <Link href={it.href} className="card flex items-center gap-3 p-3 hover:-translate-y-0.5">
                      <span className="w-12 shrink-0 text-center">
                        <span className="block font-display text-2xl font-semibold leading-none">{Number(it.date.slice(8, 10))}</span>
                        <span className="text-[11px] uppercase text-ink-muted">{formatDate(it.date, { weekday: "short" })}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{it.title}</span>
                        <span className="text-xs text-ink-muted">
                          {it.time && `${it.time} · `}
                          {it.planName ?? s.label}
                        </span>
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${s.cls}`}>
                        {s.emoji} <span className="hidden sm:inline">{s.label}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      ) : (
        <p className="mt-6 rounded-2xl border border-dashed border-sand-300 p-6 text-center text-sm text-ink-soft">
          Je agenda is nog leeg. Plan een feest, zet verjaardagen bij{" "}
          <Link href="/account/mensen" className="font-semibold text-accent underline">
            Mijn mensen
          </Link>{" "}
          of stel een{" "}
          <Link href="/account/herinneringen" className="font-semibold text-accent underline">
            herinnering
          </Link>{" "}
          in.
        </p>
      )}
    </div>
  );
}
