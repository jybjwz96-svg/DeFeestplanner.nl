import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAccountId } from "@/lib/auth";
import { listReminders } from "@/lib/db/accountExtra";
import { loadAccountPlans } from "@/lib/accountData";
import { splitPlans } from "@/lib/accountOverview";
import { todayInNL } from "@/lib/today";
import { AccountHeader } from "@/components/account/AccountNav";
import { RemindersManager } from "@/components/account/RemindersManager";

export const metadata: Metadata = { title: "Mijn herinneringen", robots: { index: false } };

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default async function HerinneringenPage({ searchParams }: { searchParams: Promise<{ feest?: string }> }) {
  const id = await getAccountId();
  const { feest } = await searchParams;
  if (!id) redirect(`/inloggen?terug=/account/herinneringen`);
  const today = iso(todayInNL());
  const [reminders, { plans, reviews }] = await Promise.all([listReminders(id).catch(() => []), loadAccountPlans(id)]);
  const { upcoming } = splitPlans(plans, reviews, today);
  const options = upcoming.map((p) => ({ id: p.plan.id, name: p.plan.name, date: p.plan.date }));
  const preselect = feest && options.some((p) => p.id === feest) ? feest : (options.length === 1 ? options[0].id : null);
  return (
    <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
      <AccountHeader title="Herinneringen" intro="Inkopen, uitnodigingen, reserveringen: stel zelf herinneringen in, koppel ze aan een feest en zet ze in je agenda." />
      <div className="mt-6">
        <RemindersManager initial={reminders} plans={options} preselect={preselect} today={today} />
      </div>
    </div>
  );
}
