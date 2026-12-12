"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Loader2, Plus, ShoppingBag, Trash2 } from "lucide-react";
import type { WishProduct, WishProductInput } from "@/lib/db/accountExtra";
import { partnerOwnLink } from "@/lib/affiliate";

const REL = "noopener noreferrer nofollow sponsored";
const linkLabel = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "link";
  }
};

/** Mijn verlanglijstje: producten bewaren, per feest indelen, notities, gekocht afvinken. */
export function WishesManager({ initial, plans }: { initial: WishProduct[]; plans: { id: string; name: string }[] }) {
  const [list, setList] = useState(initial);
  const [form, setForm] = useState({ title: "", url: "", note: "", planId: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"open" | "gekocht">("open");
  const names = useMemo(() => new Map(plans.map((p) => [p.id, p.name])), [plans]);

  async function put(w: WishProduct) {
    setList((l) => l.map((x) => (x.id === w.id ? w : x)));
    const { id, createdAt: _c, ...rest } = w;
    const r = await fetch(`/api/account/verlanglijst/${id}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(rest) }).catch(() => null);
    if (!r?.ok) setError("Opslaan lukte niet. Probeer het opnieuw.");
  }
  async function remove(id: string) {
    setList((l) => l.filter((x) => x.id !== id));
    await fetch(`/api/account/verlanglijst/${id}`, { method: "DELETE" }).catch(() => null);
  }
  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body: Partial<WishProductInput> = { title: form.title, url: form.url.trim() || null, note: form.note, planId: form.planId || null };
    const r = await fetch("/api/account/verlanglijst", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r?.ok) return setError(d.error ?? "Opslaan lukte niet.");
    if (!d.existed) setList((l) => [d.wish as WishProduct, ...l]);
    setForm({ title: "", url: "", note: "", planId: form.planId });
  }

  const shown = list.filter((w) => (filter === "open" ? !w.bought : w.bought));
  const groups = [...new Set(shown.map((w) => w.planId ?? ""))].sort((a, b) => (a === "" ? 1 : b === "" ? -1 : 0));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
      <div className="order-2 lg:order-1">
        <div className="flex gap-1.5" role="tablist" aria-label="Filter">
          {(["open", "gekocht"] as const).map((f) => (
            <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={`chip ${filter === f ? "border-ink bg-ink text-white" : "border-sand-200 bg-white"}`}>
              {f === "open" ? `Nog kopen (${list.filter((w) => !w.bought).length})` : `Gekocht (${list.filter((w) => w.bought).length})`}
            </button>
          ))}
        </div>
        {groups.map((g) => (
          <section key={g || "los"} className="mt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{g ? (names.get(g) ?? "Feest") : "Niet bij een feest"}</h2>
            <ul className="mt-2 space-y-2">
              {shown
                .filter((w) => (w.planId ?? "") === g)
                .map((w) => (
                  <li key={w.id} className="card flex gap-3 p-3">
                    {w.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={w.imageUrl} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-lg bg-white object-contain" />
                    ) : (
                      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-sand-100">
                        <ShoppingBag className="h-5 w-5 text-ink-muted" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`font-semibold leading-snug ${w.bought ? "text-ink-muted line-through" : ""}`}>{w.title}</p>
                      {w.url && (
                        <a href={partnerOwnLink(w.url).url} target="_blank" rel={REL} data-klik={`verlanglijst ${w.title}`} className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline">
                          Bekijk bij {linkLabel(w.url)} <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <input
                        aria-label={`Notitie bij ${w.title}`}
                        className="mt-1.5 w-full rounded-lg border border-transparent bg-sand-50 px-2 py-1 text-sm focus:border-sand-300 focus:outline-none"
                        defaultValue={w.note}
                        maxLength={300}
                        placeholder="Notitie, bijv. maat of kleur"
                        onBlur={(e) => e.target.value !== w.note && put({ ...w, note: e.target.value })}
                      />
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1.5 text-sm">
                          <input type="checkbox" className="h-5 w-5 accent-accent" checked={w.bought} onChange={(e) => put({ ...w, bought: e.target.checked })} /> Gekocht
                        </label>
                        <select aria-label="Bij welk feest" className="rounded-lg border border-sand-200 bg-white px-2 py-1 text-xs" value={w.planId ?? ""} onChange={(e) => put({ ...w, planId: e.target.value || null })}>
                          <option value="">Geen feest</option>
                          {plans.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <button type="button" onClick={() => remove(w.id)} className="btn btn-ghost btn-sm ml-auto px-2" aria-label={`${w.title} verwijderen`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        {!shown.length && (
          <p className="mt-5 rounded-2xl border border-dashed border-sand-300 p-6 text-center text-sm text-ink-soft">
            {filter === "open" ? "Nog niets op je verlanglijst. Tik op het hartje bij een product (bijv. bij 'Beste bij bol') of voeg zelf iets toe." : "Nog niets gekocht."}
          </p>
        )}
      </div>

      <form onSubmit={add} className="card order-1 space-y-3 p-4 lg:sticky lg:top-24 lg:order-2">
        <h2 className="font-sans text-lg font-semibold tracking-normal">Product toevoegen</h2>
        <div>
          <label htmlFor="vl-titel" className="label">
            Wat wil je hebben?
          </label>
          <input id="vl-titel" className="input" maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Bijv. heliumtank" />
        </div>
        <div>
          <label htmlFor="vl-link" className="label">
            Link (optioneel)
          </label>
          <input id="vl-link" className="input" inputMode="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="Plak een link van een webshop" />
        </div>
        <div>
          <label htmlFor="vl-feest" className="label">
            Bij welk feest? (optioneel)
          </label>
          <select id="vl-feest" className="input" value={form.planId} onChange={(e) => setForm({ ...form, planId: e.target.value })}>
            <option value="">Geen feest</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="vl-notitie" className="label">
            Notitie (optioneel)
          </label>
          <input id="vl-notitie" className="input" maxLength={300} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Bijv. in het goud" />
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-accent-soft px-3 py-2 text-sm text-accent-dark">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || !form.title.trim()} className="btn btn-primary w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Op mijn verlanglijst
        </button>
        <p className="text-xs text-ink-muted">Alleen jij ziet deze lijst. Wil je dat gasten cadeaus afstrepen? Gebruik dan de gewone wenslijst.</p>
      </form>
    </div>
  );
}
