"use client";

import { useMemo, useState } from "react";
import { Calculator, Search } from "lucide-react";
import type { Article, Category, ProductLink } from "@/lib/types";
import { unitLabel } from "@/lib/types";
import { computeQty, explainQty } from "@/lib/planner/quantity";
import { Icon } from "./Icon";
import { ProductLinks } from "./ProductLinks";

export function CatalogBrowser({ articles, categories, links }: { articles: Article[]; categories: Category[]; links: Record<string, ProductLink[]> }) {
  const [cat, setCat] = useState<string>("alle");
  const [q, setQ] = useState("");
  const [guests, setGuests] = useState(30);
  const [mode, setMode] = useState<"alle" | "kopen" | "huren">("alle");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return articles.filter(
      (a) =>
        (cat === "alle" || a.category === cat) &&
        (mode === "alle" || (mode === "kopen" ? a.canBuy : a.canRent)) &&
        (!s || a.name.toLowerCase().includes(s) || a.description.toLowerCase().includes(s) || a.tags.some((t) => t.includes(s))),
    );
  }, [articles, cat, q, mode]);

  return (
    <div className="mt-10">
      <div className="card flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Zoeken</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input className="input pl-10" placeholder="Zoek een artikel of trefwoord" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <select className="input lg:w-56" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categorie">
          <option value="alle">Alle categorieën</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select className="input lg:w-40" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)} aria-label="Kopen of huren">
          <option value="alle">Kopen en huren</option>
          <option value="kopen">Te koop</option>
          <option value="huren">Te huur</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          Aantallen voor
          <input type="number" min={1} max={2000} className="input w-20 py-2" value={guests} onChange={(e) => setGuests(Math.max(1, Number(e.target.value)))} aria-label="Aantal gasten" />
          gasten
        </label>
      </div>

      <p className="mt-4 text-sm text-ink-muted">{list.length} artikelen</p>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {list.map((a) => {
          const qty = computeQty(a.qty, guests);
          return (
            <li key={a.slug} className="card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-sand-100 text-accent">
                  {a.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <Icon name={a.icon} className="h-5 w-5" />
                  )}
                </span>
                <div className="min-w-0">
                  <h2 className="font-sans text-sm font-semibold leading-snug tracking-normal">{a.name}</h2>
                  <p className="text-xs text-ink-muted">
                    {categories.find((c) => c.slug === a.category)?.name} · {a.canBuy && a.canRent ? "kopen of huren" : a.canRent ? "huren" : "kopen"}
                  </p>
                </div>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{a.description}</p>
              <div className="mt-4 rounded-xl bg-sand-50 p-3 text-xs">
                <p className="font-semibold text-ink">
                  Voor {guests} gasten: {qty} {unitLabel(a.unit, qty)}
                </p>
                <p className="mt-1 flex items-start gap-1 text-ink-muted">
                  <Calculator className="mt-0.5 h-3 w-3 shrink-0" /> {explainQty(a.qty, guests)}
                </p>
              </div>
              <div className="mt-3">
                <ProductLinks article={a} links={links[a.slug] ?? []} compact />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
