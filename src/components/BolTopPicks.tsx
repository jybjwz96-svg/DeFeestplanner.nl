"use client";

import { useEffect, useState } from "react";
import { ExternalLink, PiggyBank, Star } from "lucide-react";
import { hasBudgetHere } from "@/lib/budgetSignal";
import { affiliateUrl } from "@/lib/affiliate";

const REL = "noopener noreferrer nofollow sponsored";

/** Staat de bol-koppeling aan? (wordt bij het bouwen bepaald, zie next.config.ts) */
export const bolTopEnabled = () => process.env.NEXT_PUBLIC_BOL_TOP === "1";

interface Product {
  title: string;
  url: string;
  image: string | null;
  rating: number | null;
}

const memo = new Map<string, Promise<Product[]>>();
function load(q: string, voordelig: boolean): Promise<Product[]> {
  const key = `${voordelig ? "voordelig:" : ""}${q}`;
  let p = memo.get(key);
  if (!p) {
    p = fetch(`/api/bol/top/${voordelig ? "voordelig" : "beste"}/${encodeURIComponent(q.toLowerCase())}`)
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d: { products?: Product[] }) => d.products ?? [])
      .catch(() => []);
    memo.set(key, p);
  }
  return p;
}

/**
 * Uitklapblok met de beste bol-producten voor een zoekterm: foto, titel en sterren.
 * Lukt het niet (of zijn er geen goede producten), dan alleen de gewone zoeklink.
 */
export function BolTopPicks({ query, searchUrl, klik }: { query: string; searchUrl: string; klik?: string }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  // Budget ingevuld? Dan eerst de voordeligste goede producten (prijzen tonen we nooit).
  const [voordelig, setVoordelig] = useState(hasBudgetHere);
  useEffect(() => {
    let alive = true;
    setProducts(null);
    load(query, voordelig).then((p) => alive && setProducts(p));
    return () => {
      alive = false;
    };
  }, [query, voordelig]);

  return (
    <div className="basis-full rounded-2xl border border-sand-200 bg-white p-2">
      {products === null ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-busy="true" aria-label="Producten laden">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[4.5rem] animate-pulse rounded-xl bg-sand-100" />
          ))}
        </div>
      ) : products.length > 0 ? (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {products.map((p) => (
            <li key={p.url}>
              <a href={affiliateUrl(p.url, "bol")} target="_blank" rel={REL} className="flex h-full gap-2 rounded-xl p-1.5 transition hover:bg-sand-100" title={p.title} data-klik={p.title}>
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain" />
                ) : (
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-sand-100">
                    <ExternalLink className="h-4 w-4 text-ink-muted" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="line-clamp-2 text-xs font-medium leading-snug text-ink [overflow-wrap:anywhere]">{p.title}</span>
                  {p.rating !== null && (
                    <span className="mt-0.5 flex items-center gap-0.5 text-[11px] text-ink-muted">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {p.rating.toLocaleString("nl-NL")}
                    </span>
                  )}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-1.5 py-1 text-xs text-ink-muted">Geen toppers gevonden, bekijk alle resultaten bij bol.</p>
      )}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-1">
        <a href={searchUrl} data-klik={klik ?? query} target="_blank" rel={REL} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-accent hover:underline">
          Alles bekijken bij bol <ExternalLink className="h-3 w-3" />
        </a>
        <button
          type="button"
          onClick={() => setVoordelig((v) => !v)}
          aria-pressed={voordelig}
          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition ${voordelig ? "bg-accent-soft text-accent-dark" : "text-ink-soft hover:bg-sand-100"}`}
          title={voordelig ? "Nu: de voordeligste goede producten. Tik voor de best beoordeelde." : "Toon de voordeligste goede producten"}
        >
          <PiggyBank className="h-3 w-3" /> {voordelig ? "Voordelig (budget)" : "Voordeliger"}
        </button>
      </div>
    </div>
  );
}
