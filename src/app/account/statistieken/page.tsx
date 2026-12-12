import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/SmartLink";
import { getAccountId } from "@/lib/auth";
import { getBudget } from "@/lib/db/plans";
import { loadAccountPlans } from "@/lib/accountData";
import { partyStats } from "@/lib/accountOverview";
import { styleById } from "@/data/styles";
import { todayInNL } from "@/lib/today";
import { AccountHeader } from "@/components/account/AccountNav";

export const metadata: Metadata = { title: "Mijn feeststatistieken", robots: { index: false } };

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export default async function StatistiekenPage() {
  const id = await getAccountId();
  if (!id) redirect("/inloggen?terug=/account/statistieken");
  const { plans, reviews, parties } = await loadAccountPlans(id);
  const budgets = Object.fromEntries(await Promise.all(plans.map(async (p) => [p.plan.id, await getBudget(p.plan.id).catch(() => null)] as const)));
  const s = partyStats(plans, reviews, budgets, iso(todayInNL()));
  const typeName = (slug: string) => (slug === "eigen-feest" ? "Eigen feest" : (parties.get(slug)?.name ?? slug));

  const tiles: [string, string, string][] = [
    ["🎉", String(s.total), s.total === 1 ? "feest gepland" : "feesten gepland"],
    ["✅", String(s.finished), "afgerond"],
    ["📅", String(s.upcoming), "komend"],
    ["👥", String(s.guests), "gasten ontvangen"],
    ["☑️", String(s.tasksDone), "taken afgevinkt"],
    ["🛍️", String(s.itemsSettled), "spullen geregeld"],
    ["⭐", s.avgRating !== null ? String(s.avgRating).replace(".", ",") : "–", "gemiddeld cijfer"],
    ["💶", s.spent !== null ? euro.format(s.spent) : "–", "uitgegeven (bijgehouden)"],
  ];

  return (
    <div className="container-page max-w-4xl pt-8 pb-12 sm:pt-12">
      <AccountHeader title="Mijn feeststatistieken" intro="Een leuk overzicht van alles wat je met De Feestplanners hebt georganiseerd." />
      {s.total === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-sand-300 p-6 text-center text-sm text-ink-soft">
          Nog geen feesten. <Link href="/feesten" className="font-semibold text-accent underline">Plan je eerste feest</Link> en zie hier je cijfers groeien.
        </p>
      ) : (
        <>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {tiles.map(([emoji, value, label]) => (
              <li key={label} className="card p-4">
                <span className="text-xl" aria-hidden>
                  {emoji}
                </span>
                <span className="mt-1 block font-display text-3xl font-semibold tabular-nums">{value}</span>
                <span className="text-sm text-ink-soft">{label}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <section className="card p-5">
              <h2 className="font-sans text-lg font-semibold tracking-normal">Meest gevierd</h2>
              <ol className="mt-3 space-y-2">
                {s.topTypes.map((t, i) => (
                  <li key={t.slug} className="flex items-center gap-3 text-sm">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-accent-soft font-semibold text-accent-dark">{i + 1}</span>
                    <span className="flex-1 font-semibold">{typeName(t.slug)}</span>
                    <span className="text-ink-muted">{t.count}×</span>
                  </li>
                ))}
              </ol>
            </section>
            <section className="card p-5">
              <h2 className="font-sans text-lg font-semibold tracking-normal">Favoriete stijlen</h2>
              {s.topStyles.length ? (
                <ol className="mt-3 space-y-2">
                  {s.topStyles.map((t, i) => (
                    <li key={t.id} className="flex items-center gap-3 text-sm">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-sage-soft font-semibold text-sage">{i + 1}</span>
                      <Link href={`/inspiratie/${t.id}`} className="flex-1 font-semibold hover:text-accent">
                        {styleById(t.id)?.name ?? t.id}
                      </Link>
                      <span className="text-ink-muted">{t.count}×</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-2 text-sm text-ink-soft">Kies een feeststijl in je planning, dan zie je hier je favorieten.</p>
              )}
            </section>
          </div>
          <p className="mt-4 text-xs text-ink-muted">Uitgaven tellen alleen mee als je het budget in je planning bijhoudt. Gasten tellen bij afgeronde feesten.</p>
        </>
      )}
    </div>
  );
}
