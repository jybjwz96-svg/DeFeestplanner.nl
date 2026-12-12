"use client";

import { useMemo } from "react";
import type { PlanItem, PlanLine } from "@/lib/types";
import { generateProposal, recalcLines } from "@/lib/planner/generate";
import { missingSuggestions, planStats } from "@/lib/planner/insights";
import { ChecklistBoard, type BoardItem } from "@/components/checklist/ChecklistBoard";
import { AffiliateNotice } from "@/components/ProductLinks";
import { useDashboard } from "./context";

const keyOf = (i: PlanItem) => `i:${i.id}`;
const idOf = (key: string) => Number(key.slice(2));

export function ItemsPanel() {
  const { detail, setDetail, access, call, toast, party, articles, categories, links } = useDashboard();
  const { plan, items } = detail;
  const owner = access === "eigenaar";
  const board: BoardItem[] = useMemo(() => items.map((i) => ({ ...i, key: keyOf(i) })), [items]);

  const suggestions = useMemo(() => {
    if (!owner) return [];
    const weather = generateProposal(plan, party, articles).suggestions.filter((s) => s.kind === "weer" || s.kind === "ruimte");
    return [...weather, ...missingSuggestions(plan, items, party, articles).slice(0, 3)];
  }, [owner, plan, items, party, articles]);

  /** Optimistisch bijwerken; bij een fout terugzetten. Daarna afhankelijke aantallen (vlees/vega) bijstellen. */
  const onPatch = async (key: string, patch: Partial<PlanLine>) => {
    const id = idOf(key);
    const before = items.find((i) => i.id === id);
    if (!before) return;
    const next = items.map((i) => (i.id === id ? { ...i, ...patch } : i));
    const needsRecalc = owner && ("status" in patch || "qty" in patch);
    const recalced = needsRecalc ? recalcLines(next, plan, party, articles) : next;
    // Zonder herberekening functioneel bijwerken, zodat meerdere wijzigingen tegelijk (groep afvinken) elkaar niet overschrijven.
    setDetail((d) => ({ ...d, items: needsRecalc ? recalced : d.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
    const saved = await call<PlanItem>(`/api/plans/${plan.id}/items/${id}`, "PATCH", patch);
    if (!saved) return setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === id ? before : i)) }));
    for (const r of recalced) {
      const old = next.find((n) => n.id === r.id);
      if (old && r.id !== id && old.qty !== r.qty) await call(`/api/plans/${plan.id}/items/${r.id}`, "PATCH", { qty: r.qty });
    }
  };

  const onRemove = async (key: string) => {
    const id = idOf(key);
    const before = items.find((i) => i.id === id);
    setDetail((d) => ({ ...d, items: d.items.filter((i) => i.id !== id) }));
    if (!(await call(`/api/plans/${plan.id}/items/${id}`, "DELETE")) && before) setDetail((d) => ({ ...d, items: [...d.items, before].sort((a, b) => a.sort - b.sort) }));
    else if (before) toast(`${before.name} verwijderd`);
  };

  const onAddArticle = async (slug: string) => {
    const r = await call<{ item: PlanItem; merged: boolean }>(`/api/plans/${plan.id}/items`, "POST", { articleSlug: slug });
    if (!r) return;
    setDetail((d) => ({ ...d, items: r.merged ? d.items.map((i) => (i.id === r.item.id ? r.item : i)) : [...d.items, r.item] }));
    toast(r.merged ? `${r.item.name} stond al op je lijst` : `${r.item.name} toegevoegd`);
  };

  const onAddCustom = async (line: PlanLine): Promise<string | void> => {
    const res = await fetch(`/api/plans/${plan.id}/items`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ line }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return data.error ?? "Toevoegen is niet gelukt.";
    setDetail((d) => ({ ...d, items: [...d.items, (data as { item: PlanItem }).item] }));
    toast(`${line.name} toegevoegd`);
  };

  const stats = planStats(items);
  /** Alles in huis: alle openstaande spullen afvinken. Het totaal telt de taken nog gewoon mee. */
  const allDone = async () => {
    const before = items;
    setDetail((d) => ({ ...d, items: d.items.map((i) => (i.status !== "niet_nodig" && i.status !== "in_bezit" ? { ...i, done: true } : i)) }));
    const r = await call<{ ids: number[] }>(`/api/plans/${plan.id}/items/alles-geregeld`, "POST");
    if (!r) setDetail((d) => ({ ...d, items: before }));
    else toast("Top! Alle spullen staan op geregeld. 🎉");
  };

  const onAddCategory = async (name: string) => {
    const r = await call<{ name: string }>(`/api/plans/${plan.id}/categories`, "POST", { name });
    if (r) setDetail((d) => ({ ...d, customCategories: [...new Set([...d.customCategories, r.name])] }));
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">Artikelen</h2>
        <p className="text-sm text-ink-soft">
          {access === "kijker"
            ? "Je bekijkt de lijst van de organisator."
            : access === "helper"
              ? "Vink af wat je geregeld hebt en geef aan of iets gekocht of gehuurd wordt."
              : "Vink af wat geregeld is, kies kopen, huren of ‘heb ik al’, pas aantallen aan of voeg zelf iets toe."}
        </p>
      </div>
      <ChecklistBoard
        items={board}
        articles={articles}
        categories={categories}
        customCategories={detail.customCategories}
        links={links}
        input={plan}
        partyType={party}
        perms={{ edit: owner, status: access !== "kijker" }}
        suggestions={suggestions}
        onPatch={onPatch}
        onRemove={owner ? onRemove : undefined}
        onAddArticle={owner ? onAddArticle : undefined}
        onAddCustom={owner ? onAddCustom : undefined}
        onAddCategory={owner ? onAddCategory : undefined}
      />
      {access !== "kijker" && stats.needed > 0 && (
        stats.open > 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-[var(--radius-card)] border border-dashed border-sage/50 bg-sage-soft/50 p-5 text-center">
            <p className="font-semibold">Heb je alle spullen in huis?</p>
            <p className="text-sm text-ink-soft">Nog {stats.open} {stats.open === 1 ? "ding" : "dingen"} open. Klaar met shoppen? Vink alles in één keer af.</p>
            <button type="button" onClick={allDone} className="btn btn-primary mt-1">
              ✓ Alles geregeld
            </button>
          </div>
        ) : (
          <p className="rounded-[var(--radius-card)] bg-sage-soft p-4 text-center text-sm font-semibold text-sage">🎉 Alle spullen zijn geregeld. Je uitnodiging en taken vind je in het overzicht.</p>
        )
      )}
      <AffiliateNotice always />
    </div>
  );
}
