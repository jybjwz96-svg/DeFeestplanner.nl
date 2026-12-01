"use client";

import { useMemo, useState } from "react";
import { Lightbulb, PiggyBank, Receipt, TrendingDown, Wallet } from "lucide-react";
import type { PlanItem } from "@/lib/types";
import { budgetAdvice, lineTotal, sumLines } from "@/lib/planner/generate";
import { euro, round2 } from "@/lib/planner/quantity";
import { useDashboard } from "./context";

export function budgetSummary(items: PlanItem[], budget: number) {
  const estimated = sumLines(items);
  const actual = round2(items.reduce((s, i) => s + (i.actualCost ?? 0), 0));
  const expected = round2(items.reduce((s, i) => s + (i.actualCost ?? lineTotal(i)), 0));
  return { estimated, actual, expected, remaining: round2(budget - expected) };
}

export function BudgetPanel() {
  const { detail, setDetail, readOnly, call, catName, articles } = useDashboard();
  const { plan, items } = detail;
  const s = budgetSummary(items, plan.budget);
  const [budget, setBudget] = useState(String(plan.budget));

  const perCat = useMemo(() => {
    const map = new Map<string, { est: number; act: number; exp: number }>();
    for (const i of items) {
      const c = map.get(i.category) ?? { est: 0, act: 0, exp: 0 };
      c.est += lineTotal(i);
      c.act += i.actualCost ?? 0;
      c.exp += i.actualCost ?? lineTotal(i);
      map.set(i.category, c);
    }
    return [...map.entries()].map(([cat, v]) => ({ cat, est: round2(v.est), act: round2(v.act), exp: round2(v.exp) })).sort((a, b) => b.exp - a.exp);
  }, [items]);
  const maxCat = Math.max(1, ...perCat.map((c) => Math.max(c.est, c.exp)));

  const advice = useMemo(() => budgetAdvice(items, plan, articles, s.expected).filter((a) => a.kind !== "tip"), [items, plan, articles, s.expected]);

  const saveBudget = async () => {
    const n = Number(budget.replace(",", "."));
    if (!Number.isFinite(n) || n < 0 || n === plan.budget) return setBudget(String(plan.budget));
    setDetail((d) => ({ ...d, plan: { ...d.plan, budget: n } }));
    await call(`/api/plans/${plan.id}`, "PATCH", { budget: n });
  };

  const saveActual = async (item: PlanItem, value: string) => {
    const v = value.trim() === "" ? null : Number(value.replace(",", "."));
    if (v !== null && (!Number.isFinite(v) || v < 0)) return;
    if (v === item.actualCost) return;
    setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? { ...i, actualCost: v } : i)) }));
    await call(`/api/plans/${plan.id}/items/${item.id}`, "PATCH", { actualCost: v });
  };

  const pct = plan.budget > 0 ? Math.min(100, (s.expected / plan.budget) * 100) : 0;
  const over = plan.budget > 0 && s.expected > plan.budget;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Mijn budget</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Wallet} label="Totaal beschikbaar">
          {readOnly ? (
            euro(plan.budget)
          ) : (
            <span className="flex items-center gap-1">
              €
              <input className="w-28 rounded-lg border border-transparent bg-transparent px-1 font-display text-2xl font-semibold tabular-nums hover:border-sand-200 focus:border-accent focus:outline-none" inputMode="decimal" value={budget} onChange={(e) => setBudget(e.target.value)} onBlur={saveBudget} aria-label="Totaal budget" />
            </span>
          )}
        </Stat>
        <Stat icon={Receipt} label="Geschatte uitgaven">{euro(s.estimated)}</Stat>
        <Stat icon={PiggyBank} label="Werkelijke uitgaven">{euro(s.actual)}</Stat>
        <Stat icon={TrendingDown} label="Resterend budget" tone={s.remaining < 0 ? "danger" : "ok"}>
          {euro(s.remaining)}
        </Stat>
      </div>

      {plan.budget > 0 && (
        <div className="card p-5">
          <div className="flex justify-between text-sm">
            <span className="text-ink-soft">Verwachte eindkosten (werkelijk waar ingevuld, anders geschat)</span>
            <span className={`font-semibold ${over ? "text-danger" : "text-sage"}`}>
              {euro(s.expected)} van {euro(plan.budget)}
            </span>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-sand-100">
            <div className={`h-full rounded-full ${over ? "bg-danger" : pct > 85 ? "bg-gold" : "bg-sage"}`} style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {advice.length > 0 && (
        <div className="card p-5">
          <h3 className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal">
            <Lightbulb className="h-5 w-5 text-accent" /> Budgetbewaking
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            {advice.map((a, i) => (
              <li key={i} className={`rounded-xl px-3 py-2 ${a.saving ? "bg-sand-100" : "bg-danger-soft/60"}`}>
                {a.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card p-5">
        <h3 className="font-sans text-base font-semibold tracking-normal">Verdeling per categorie</h3>
        <ul className="mt-4 space-y-3">
          {perCat.map((c) => (
            <li key={c.cat} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm">
              <span className="truncate text-ink-soft">{catName(c.cat)}</span>
              <span className="relative h-3 overflow-hidden rounded-full bg-sand-100">
                <span className="absolute inset-y-0 left-0 rounded-full bg-sand-300" style={{ width: `${(c.est / maxCat) * 100}%` }} />
                {c.act > 0 && <span className="absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: `${(c.act / maxCat) * 100}%` }} />}
              </span>
              <span className="text-right tabular-nums">
                {euro(Math.round(c.exp))}
                {plan.budget > 0 && <span className="ml-1 text-xs text-ink-muted">({Math.round((c.exp / plan.budget) * 100)}%)</span>}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex gap-4 text-xs text-ink-muted">
          <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-sand-300" /> geschat</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-accent" /> werkelijk</span>
        </p>
      </div>

      <div className="card overflow-hidden">
        <h3 className="border-b border-sand-100 px-5 py-3 font-sans text-base font-semibold tracking-normal">Werkelijke uitgaven bijhouden</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-sand-50 text-left text-xs uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-5 py-2 font-medium">Artikel</th>
                <th className="px-3 py-2 text-right font-medium">Geschat</th>
                <th className="px-5 py-2 text-right font-medium">Werkelijk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {items
                .filter((i) => lineTotal(i) > 0 || i.actualCost !== null)
                .map((i) => (
                  <tr key={i.id}>
                    <td className="px-5 py-2">
                      {i.name}
                      <span className="block text-xs text-ink-muted">{catName(i.category)}</span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-ink-soft">{euro(lineTotal(i))}</td>
                    <td className="px-5 py-2 text-right">
                      {readOnly ? (
                        <span className="tabular-nums">{i.actualCost !== null ? euro(i.actualCost) : "—"}</span>
                      ) : (
                        <input
                          className="input w-28 py-1 text-right tabular-nums"
                          inputMode="decimal"
                          placeholder="—"
                          defaultValue={i.actualCost ?? ""}
                          onBlur={(e) => saveActual(i, e.target.value)}
                          aria-label={`Werkelijke kosten ${i.name}`}
                        />
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: I, label, children, tone }: { icon: typeof Wallet; label: string; children: React.ReactNode; tone?: "danger" | "ok" }) {
  return (
    <div className="card p-5">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
        <I className="h-4 w-4" /> {label}
      </p>
      <div className={`mt-2 font-display text-2xl font-semibold tabular-nums ${tone === "danger" ? "text-danger" : ""}`}>{children}</div>
    </div>
  );
}
