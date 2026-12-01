"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Copy, FolderPlus, Lightbulb, Plus, Search, Trash2 } from "lucide-react";
import type { PlanItem, PlanLine, Unit } from "@/lib/types";
import { UNIT_LABELS, unitLabel } from "@/lib/types";
import { lineTotal, sumLines } from "@/lib/planner/generate";
import { chooseAcquisition, euro } from "@/lib/planner/quantity";
import { findDuplicates, missingSuggestions } from "@/lib/planner/insights";
import { Icon } from "@/components/Icon";
import { useDashboard } from "./context";

export function ItemsPanel() {
  const { detail, setDetail, readOnly, categories, catName, catIcon, call, toast, party, articles, bySlug } = useDashboard();
  const { plan, items } = detail;
  const [filter, setFilter] = useState<"alles" | "open" | "klaar">("alles");

  const allCats = useMemo(() => {
    const used = new Set(items.map((i) => i.category));
    const catalog = categories.filter((c) => used.has(c.slug)).map((c) => c.slug);
    const custom = [...new Set([...detail.customCategories, ...items.map((i) => i.category).filter((c) => !categories.some((x) => x.slug === c))])];
    return [...catalog, ...custom];
  }, [items, categories, detail.customCategories]);

  const missing = useMemo(() => (readOnly ? [] : missingSuggestions(plan, items, party, articles).slice(0, 4)), [plan, items, party, articles, readOnly]);
  const dupes = useMemo(() => findDuplicates(items), [items]);

  const patchItem = async (item: PlanItem, patch: Partial<PlanItem>) => {
    setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? { ...i, ...patch } : i)) }));
    const updated = await call<PlanItem>(`/api/plans/${plan.id}/items/${item.id}`, "PATCH", patch);
    if (!updated) setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? item : i)) }));
  };

  const removeItem = async (item: PlanItem) => {
    setDetail((d) => ({ ...d, items: d.items.filter((i) => i.id !== item.id) }));
    const ok = await call(`/api/plans/${plan.id}/items/${item.id}`, "DELETE");
    if (!ok) setDetail((d) => ({ ...d, items: [...d.items, item].sort((a, b) => a.sort - b.sort) }));
    else toast(`${item.name} verwijderd`);
  };

  const addArticle = async (slug: string) => {
    const r = await call<{ item: PlanItem; merged: boolean }>(`/api/plans/${plan.id}/items`, "POST", { articleSlug: slug });
    if (!r) return;
    setDetail((d) => ({ ...d, items: r.merged ? d.items.map((i) => (i.id === r.item.id ? r.item : i)) : [...d.items, r.item] }));
    toast(r.merged ? `${r.item.name} stond er al in: aantal opgehoogd naar ${r.item.qty}` : `${r.item.name} toegevoegd`);
  };

  const visible = (i: PlanItem) => (filter === "alles" ? true : filter === "open" ? !i.checked : i.checked);
  const total = sumLines(items);
  const doneCount = items.filter((i) => i.checked).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Mijn artikelen</h2>
          <p className="text-sm text-ink-soft">
            {items.length} artikelen · {doneCount} geregeld · geschat {euro(total)}
          </p>
        </div>
        <div className="inline-flex rounded-full border border-sand-200 bg-white p-1 text-sm" role="tablist" aria-label="Filter">
          {(["alles", "open", "klaar"] as const).map((f) => (
            <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={`rounded-full px-3.5 py-1.5 capitalize ${filter === f ? "bg-ink text-white" : "text-ink-soft"}`}>
              {f === "klaar" ? "Geregeld" : f === "open" ? "Nog doen" : "Alles"}
            </button>
          ))}
        </div>
      </div>

      {dupes.length > 0 && (
        <div className="flex gap-3 rounded-2xl border border-gold/40 bg-[#fbf3e2] p-4 text-sm">
          <Copy className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <div>
            <p className="font-semibold">Mogelijk dubbele artikelen</p>
            <ul className="mt-1 text-ink-soft">
              {dupes.map((g) => (
                <li key={g[0].id}>{g.map((x) => `${x.name} (${x.qty})`).join(" en ")}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {missing.length > 0 && (
        <div className="rounded-2xl bg-accent-soft/50 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Lightbulb className="h-4 w-4 text-accent" /> Misschien vergeten?
          </p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {missing.map((m) => (
              <li key={m.articleSlug} className="flex items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-sm">
                <span className="text-ink-soft">{m.message}</span>
                <button type="button" className="btn btn-secondary btn-sm shrink-0" onClick={() => addArticle(m.articleSlug!)}>
                  <Plus className="h-3.5 w-3.5" /> Toevoegen
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {allCats.map((cat) => {
        const list = items.filter((i) => i.category === cat).filter(visible);
        const all = items.filter((i) => i.category === cat);
        if (!list.length && (filter !== "alles" || all.length)) return null;
        return (
          <section key={cat} className="card overflow-hidden">
            <h3 className="flex items-center justify-between gap-2 border-b border-sand-100 bg-sand-50 px-5 py-3 font-sans text-sm font-semibold tracking-normal">
              <span className="flex items-center gap-2">
                <Icon name={catIcon(cat)} className="h-4 w-4 text-accent" /> {catName(cat)}
                <span className="font-normal text-ink-muted">
                  {all.filter((i) => i.checked).length}/{all.length}
                </span>
              </span>
              <span className="tabular-nums text-ink-soft">{euro(sumLines(all))}</span>
            </h3>
            {list.length === 0 ? (
              <p className="px-5 py-4 text-sm text-ink-muted">Nog geen artikelen in deze categorie.</p>
            ) : (
              <ul className="divide-y divide-sand-100">
                {list.map((i) => (
                  <ItemRow key={i.id} item={i} readOnly={readOnly} onPatch={(p) => patchItem(i, p)} onRemove={() => removeItem(i)} icon={i.articleSlug ? bySlug.get(i.articleSlug)?.icon : undefined} />
                ))}
              </ul>
            )}
          </section>
        );
      })}

      {!readOnly && <AddItems onAddArticle={addArticle} allCats={allCats} />}
    </div>
  );
}

function ItemRow({ item, readOnly, onPatch, onRemove, icon }: { item: PlanItem; readOnly: boolean; onPatch: (p: Partial<PlanItem>) => void; onRemove: () => void; icon?: string }) {
  const [qty, setQty] = useState(String(item.qty));
  const [price, setPrice] = useState(String(item.unitPrice));
  const commitQty = () => {
    const n = Number(qty.replace(",", "."));
    if (!Number.isFinite(n) || n < 0) return setQty(String(item.qty));
    if (n !== item.qty) onPatch({ qty: n });
  };
  const commitPrice = () => {
    const n = Number(price.replace(",", "."));
    if (!Number.isFinite(n) || n < 0) return setPrice(String(item.unitPrice));
    if (n !== item.unitPrice) onPatch({ unitPrice: n });
  };
  return (
    <li className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 px-5 py-3.5 sm:grid-cols-[auto_1fr_auto_auto_auto] sm:items-center">
      <input
        type="checkbox"
        className="mt-1 h-5 w-5 accent-[var(--color-sage)] sm:mt-0"
        checked={item.checked}
        disabled={readOnly}
        onChange={(e) => onPatch({ checked: e.target.checked })}
        aria-label={`${item.name} afvinken`}
      />
      <div className="min-w-0">
        <p className={`flex items-center gap-2 text-sm font-medium ${item.checked ? "text-ink-muted line-through" : "text-ink"}`}>
          {icon && <Icon name={icon} className="h-4 w-4 shrink-0 text-ink-muted" />}
          <span className="truncate">{item.name}</span>
        </p>
        <p className="text-xs text-ink-muted">
          {item.priority}
          {item.source === "handmatig" ? " · eigen artikel" : item.source === "assistent" ? " · via assistent" : ""}
          {item.note && ` · ${item.note}`}
        </p>
      </div>
      <div className="col-start-2 flex items-center gap-2 sm:col-start-auto">
        {readOnly ? (
          <span className="text-sm tabular-nums">
            {item.qty} {unitLabel(item.unit, item.qty)}
          </span>
        ) : (
          <>
            <input className="input w-20 py-1.5 text-center tabular-nums" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} onBlur={commitQty} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} aria-label={`Aantal ${item.name}`} />
            <span className="text-xs text-ink-muted">{unitLabel(item.unit, item.qty)}</span>
          </>
        )}
        <span className="chip">{item.acquisition}</span>
      </div>
      <div className="col-start-2 flex items-center gap-1 text-xs text-ink-muted sm:col-start-auto">
        à{" "}
        {readOnly || item.articleSlug ? (
          <span className="tabular-nums">{euro(item.unitPrice)}</span>
        ) : (
          <input className="input w-20 py-1 text-right text-xs tabular-nums" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} onBlur={commitPrice} aria-label={`Prijs per stuk ${item.name}`} />
        )}
      </div>
      <div className="col-start-2 flex items-center justify-between gap-3 sm:col-start-auto sm:justify-end">
        <span className="text-sm font-semibold tabular-nums">{lineTotal(item) > 0 ? euro(lineTotal(item)) : "—"}</span>
        {!readOnly && (
          <button type="button" onClick={onRemove} className="rounded-full p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger" aria-label={`${item.name} verwijderen`}>
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </li>
  );
}

function AddItems({ onAddArticle, allCats }: { onAddArticle: (slug: string) => void; allCats: string[] }) {
  const { detail, setDetail, articles, categories, catName, call, toast } = useDashboard();
  const [mode, setMode] = useState<"catalogus" | "eigen" | "categorie">("catalogus");
  const [q, setQ] = useState("");
  const present = new Set(detail.items.map((i) => i.articleSlug));
  const results =
    q.trim().length >= 2
      ? articles.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()) || a.tags.some((t) => t.includes(q.toLowerCase()))).slice(0, 10)
      : [];

  const [form, setForm] = useState({ name: "", category: allCats[0] ?? "praktisch", qty: "1", unit: "stuk" as Unit, unitPrice: "0", acquisition: "kopen" as PlanLine["acquisition"] });
  const [err, setErr] = useState<string | null>(null);
  const [newCat, setNewCat] = useState("");

  const submitCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(form.qty.replace(",", "."));
    const unitPrice = Number(form.unitPrice.replace(",", "."));
    if (form.name.trim().length < 2) return setErr("Geef het artikel een naam.");
    if (!Number.isFinite(qty) || qty <= 0) return setErr("Vul een geldig aantal in.");
    if (!Number.isFinite(unitPrice) || unitPrice < 0) return setErr("Vul een geldige prijs in.");
    setErr(null);
    const r = await call<{ item: PlanItem }>(`/api/plans/${detail.plan.id}/items`, "POST", {
      line: { articleSlug: null, name: form.name.trim(), category: form.category, qty, unit: form.unit, acquisition: form.acquisition, unitPrice, priority: "aanbevolen", note: "", source: "handmatig" },
    });
    if (!r) return;
    setDetail((d) => ({ ...d, items: [...d.items, r.item] }));
    toast(`${r.item.name} toegevoegd`);
    setForm((f) => ({ ...f, name: "", qty: "1", unitPrice: "0" }));
  };

  const submitCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCat.trim();
    if (name.length < 2) return;
    const r = await call<{ name: string }>(`/api/plans/${detail.plan.id}/categories`, "POST", { name });
    if (!r) return;
    setDetail((d) => ({ ...d, customCategories: [...new Set([...d.customCategories, r.name])] }));
    setForm((f) => ({ ...f, category: r.name }));
    setNewCat("");
    setMode("eigen");
    toast(`Categorie '${r.name}' toegevoegd`);
  };

  const catOptions = [...new Set([...categories.map((c) => c.slug), ...detail.customCategories])];

  return (
    <section className="card p-6">
      <div className="flex flex-wrap gap-2">
        {([
          ["catalogus", "Uit catalogus", Search],
          ["eigen", "Eigen artikel", Plus],
          ["categorie", "Nieuwe categorie", FolderPlus],
        ] as const).map(([m, label, I]) => (
          <button key={m} type="button" onClick={() => setMode(m)} className={`btn btn-sm ${mode === m ? "btn-primary" : "btn-secondary"}`}>
            <I className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {mode === "catalogus" && (
        <div className="mt-4">
          <input className="input" placeholder="Zoek op naam of trefwoord, bijvoorbeeld 'tent' of 'kinderen'" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Zoek in de catalogus" />
          <ul className="mt-2 divide-y divide-sand-100">
            {results.map((a) => {
              const { unitPrice, acquisition } = chooseAcquisition(a, detail.plan.sourcing);
              return (
                <li key={a.slug} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon name={a.icon} className="h-4 w-4 shrink-0 text-ink-muted" />
                    <span className="truncate">{a.name}</span>
                    <span className="hidden text-xs text-ink-muted sm:inline">
                      {catName(a.category)} · {acquisition} {euro(unitPrice)}
                    </span>
                  </span>
                  <button type="button" className="btn btn-secondary btn-sm shrink-0" onClick={() => onAddArticle(a.slug)}>
                    <Plus className="h-3.5 w-3.5" /> {present.has(a.slug) ? "Meer" : "Toevoegen"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {mode === "eigen" && (
        <form onSubmit={submitCustom} className="mt-4 grid gap-3 sm:grid-cols-6">
          <input className="input sm:col-span-3" placeholder="Naam van het artikel" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-label="Naam" maxLength={160} />
          <select className="input sm:col-span-3" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} aria-label="Categorie">
            {catOptions.map((c) => (
              <option key={c} value={c}>
                {catName(c)}
              </option>
            ))}
          </select>
          <input className="input sm:col-span-1" inputMode="decimal" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} aria-label="Aantal" />
          <select className="input sm:col-span-2" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value as Unit })} aria-label="Eenheid">
            {Object.keys(UNIT_LABELS).map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
          <div className="relative sm:col-span-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted">€</span>
            <input className="input pl-6" inputMode="decimal" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} aria-label="Prijs per eenheid" />
          </div>
          <select className="input sm:col-span-2" value={form.acquisition} onChange={(e) => setForm({ ...form, acquisition: e.target.value as PlanLine["acquisition"] })} aria-label="Kopen of huren">
            <option value="kopen">kopen</option>
            <option value="huren">huren</option>
            <option value="zelf">zelf / al in bezit</option>
            <option value="regelen">regelen</option>
          </select>
          {err && (
            <p className="flex items-center gap-1 text-xs text-danger sm:col-span-6">
              <AlertTriangle className="h-3.5 w-3.5" /> {err}
            </p>
          )}
          <button className="btn btn-primary sm:col-span-6 sm:justify-self-start">
            <Plus className="h-4 w-4" /> Artikel toevoegen
          </button>
        </form>
      )}

      {mode === "categorie" && (
        <form onSubmit={submitCategory} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input className="input" placeholder="Bijvoorbeeld: Cadeaus, Vervoer, Kleding" value={newCat} onChange={(e) => setNewCat(e.target.value)} maxLength={60} aria-label="Naam nieuwe categorie" />
          <button className="btn btn-primary shrink-0" disabled={newCat.trim().length < 2}>
            <FolderPlus className="h-4 w-4" /> Categorie toevoegen
          </button>
        </form>
      )}
    </section>
  );
}
