"use client";

import { Printer, ShoppingBag, Truck, Wrench } from "lucide-react";
import type { PlanItem } from "@/lib/types";
import { unitLabel } from "@/lib/types";
import { lineTotal, sumLines } from "@/lib/planner/generate";
import { shoppingList } from "@/lib/planner/insights";
import { euro } from "@/lib/planner/quantity";
import { useDashboard } from "./context";

export function ShoppingPanel() {
  const { detail, setDetail, readOnly, call, catName } = useDashboard();
  const list = shoppingList(detail.items);
  const base = readOnly ? `/gedeeld/${detail.plan.shareToken}` : `/planning/${detail.plan.id}`;

  const check = async (item: PlanItem) => {
    setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? { ...i, checked: true } : i)) }));
    const r = await call(`/api/plans/${detail.plan.id}/items/${item.id}`, "PATCH", { checked: true });
    if (!r) setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? item : i)) }));
  };

  const sections = [
    { key: "kopen", title: "Kopen", icon: ShoppingBag, groups: list.kopen },
    { key: "huren", title: "Huren / reserveren", icon: Truck, groups: list.huren },
    { key: "regelen", title: "Zelf regelen of al in huis", icon: Wrench, groups: list.regelen },
  ];
  const empty = sections.every((s) => !s.groups.length);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Boodschappenlijst</h2>
          <p className="text-sm text-ink-soft">Alles wat nog niet is afgevinkt. Vink af zodra je het hebt gekocht of gereserveerd.</p>
        </div>
        <a href={`${base}/print?deel=boodschappen`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
          <Printer className="h-3.5 w-3.5" /> Print lijst
        </a>
      </div>
      {empty && <div className="card p-10 text-center text-ink-soft">Alles is geregeld. Tijd om te feesten! 🎉</div>}
      {sections.map(
        (s) =>
          s.groups.length > 0 && (
            <section key={s.key} className="card p-5">
              <h3 className="flex items-center justify-between font-sans text-base font-semibold tracking-normal">
                <span className="flex items-center gap-2">
                  <s.icon className="h-5 w-5 text-accent" /> {s.title}
                </span>
                <span className="text-sm font-normal tabular-nums text-ink-soft">{euro(sumLines(s.groups.flatMap((g) => g.items)))}</span>
              </h3>
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                {s.groups.map((g) => (
                  <div key={g.category}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{catName(g.category)}</p>
                    <ul className="mt-2 space-y-1.5">
                      {g.items.map((i) => (
                        <li key={i.id} className="flex items-start gap-3 text-sm">
                          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-sage)]" disabled={readOnly} onChange={() => check(i)} aria-label={`${i.name} afvinken`} />
                          <span className="flex-1">
                            <strong className="tabular-nums">
                              {i.qty} {unitLabel(i.unit, i.qty)}
                            </strong>{" "}
                            {i.name}
                          </span>
                          {lineTotal(i) > 0 && <span className="text-xs tabular-nums text-ink-muted">{euro(lineTotal(i))}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ),
      )}
    </div>
  );
}
