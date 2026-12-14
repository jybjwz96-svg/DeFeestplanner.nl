"use client";

import { shopWordFor } from "@/lib/partyShopWord";
import { ClipboardList, PackageCheck, Printer, ShoppingBag, ShoppingCart, Truck } from "lucide-react";
import type { PlanItem } from "@/lib/types";
import { unitLabel } from "@/lib/types";
import { smartShoppingList } from "@/lib/planner/insights";
import { ShareShopping } from "@/components/checklist/ShareShopping";
import { styleById } from "@/data/styles";
import { ProductLinks, linkModeFor } from "@/components/ProductLinks";
import { useDashboard } from "./context";

export function ShoppingPanel({ exportBase }: { exportBase: string }) {
  const { detail, setDetail, readOnly, call, catName, bySlug, links } = useDashboard();
  const list = smartShoppingList(detail.items);
  const styleWord = styleById(detail.plan.style)?.searchWord;

  const check = async (item: PlanItem) => {
    setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? { ...i, done: true } : i)) }));
    const r = await call(`/api/plans/${detail.plan.id}/items/${item.id}`, "PATCH", { done: true });
    if (!r) setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? item : i)) }));
  };

  const markOrdered = async (item: PlanItem) => {
    setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? { ...i, status: "besteld" } : i)) }));
    const r = await call(`/api/plans/${detail.plan.id}/items/${item.id}`, "PATCH", { status: "besteld" });
    if (!r) setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? item : i)) }));
  };

  const sections = [
    { key: "supermarkt", title: "Supermarkt (eten en drinken)", icon: ShoppingCart, groups: list.supermarkt },
    { key: "kopen", title: "Winkel of online", icon: ShoppingBag, groups: list.winkel },
    { key: "besteld", title: "Besteld, nog onderweg", icon: PackageCheck, groups: list.besteld },
    { key: "huren", title: "Huren of reserveren", icon: Truck, groups: list.huren },
    { key: "regelen", title: "Nog beslissen of regelen", icon: ClipboardList, groups: list.regelen },
  ];
  const empty = sections.every((s) => !s.groups.length);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Boodschappenlijst</h2>
          <p className="text-sm text-ink-soft">Alles wat nog gekocht, gehuurd of geregeld moet worden. Besteld? Tik op "Besteld". Vink af zodra het binnen is.</p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <ShareShopping items={detail.items} title={detail.plan.name} />
          <a href={`${exportBase}/print?deel=boodschappen`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
            <Printer className="h-3.5 w-3.5" /> Print lijst
          </a>
        </div>
      </div>
      {empty && <div className="card p-10 text-center text-ink-soft">Alles is geregeld. Tijd om te feesten! 🎉</div>}
      {sections.map(
        (s) =>
          s.groups.length > 0 && (
            <section key={s.key} className="card p-5">
              <h3 className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal">
                <s.icon className="h-5 w-5 text-accent" /> {s.title}
                <span className="text-sm font-normal text-ink-muted">({s.groups.reduce((n, g) => n + g.items.length, 0)})</span>
              </h3>
              <div className="mt-4 grid gap-6 md:grid-cols-2">
                {s.groups.map((g) => (
                  <div key={g.category}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{catName(g.category)}</p>
                    <ul className="mt-2 space-y-3">
                      {g.items.map((i) => {
                        const a = i.articleSlug ? bySlug.get(i.articleSlug) : undefined;
                        return (
                          <li key={i.id} className="text-sm">
                            <label className="flex items-start gap-3">
                              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-sage)]" disabled={readOnly} onChange={() => check(i)} aria-label={`${i.name} afvinken`} />
                              <span className="flex-1">
                                <strong className="tabular-nums">
                                  {i.qty} {unitLabel(i.unit, i.qty)}
                                </strong>{" "}
                                {i.name}
                              </span>
                            </label>
                            {s.key === "kopen" && !readOnly && (
                              <button type="button" className="ml-7 mt-1 text-xs font-semibold text-[#5d4683] underline-offset-2 hover:underline" onClick={() => markOrdered(i)}>
                                ✓ Besteld
                              </button>
                            )}
                            {s.key !== "besteld" && (a || (s.key !== "supermarkt" && i.category !== "catering")) && (
                              // Ook bij "Nog beslissen of regelen" en bij eigen artikelen: dan zoeken we op de naam.
                              <div className="ml-7 mt-1">
                                {a ? (
                                  <ProductLinks article={a} links={links[a.slug] ?? []} styleWord={shopWordFor(a.slug, detail.plan.partyType, styleWord)} compact mode={s.key === "huren" ? "huren" : s.key === "regelen" ? linkModeFor("regelen", a) : "kopen"} simple partyType={detail.plan.partyType} />
                                ) : (
                                  <ProductLinks article={{ category: i.category, searchQuery: i.name, canRent: false }} links={[]} compact mode="kopen" custom simple partyType={detail.plan.partyType} />
                                )}
                              </div>
                            )}
                          </li>
                        );
                      })}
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
