"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ShoppingBag, Star } from "lucide-react";
import { PROVIDER_COLORS, PROVIDERS, affiliateUrl } from "@/lib/affiliate";
import { BolThumb, BolTopPicks, bolTopEnabled } from "@/components/BolTopPicks";
import type { Gear } from "@/lib/gear";
import { partyProFits, shopById, shopHomeUrl, shopSearchUrl } from "@/lib/shops";

const REL = "noopener noreferrer nofollow sponsored";

/** Knop naar PartyPro (via Awin), alleen bij versiering en ballonnen en als de koppeling aan staat. */
export function PartyProButton({ query, category, className = "" }: { query: string; category?: string; className?: string }) {
  const shop = shopById("partypro");
  if (!shop || !partyProFits(query, category)) return null;
  return (
    <a
      href={shopSearchUrl(shop, query)}
      data-klik={query}
      target="_blank"
      rel={REL}
      className={className || "inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:border-accent hover:text-accent"}
      title={`Zoek "${query}" bij PartyPro (opent in nieuw tabblad)`}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: PROVIDER_COLORS.partypro }} aria-hidden /> PartyPro
    </a>
  );
}

/** Knop naar Kwalitaria (via Daisycon): de snelle hap. Waar hij past bepaalt kwalitariaFits(). */
export function KwalitariaButton({ klik, label = "Kwalitaria", className = "" }: { klik?: string; label?: string; className?: string }) {
  const shop = shopById("kwalitaria");
  if (!shop?.daisycon) return null;
  return (
    <a
      href={shopHomeUrl(shop)}
      data-klik={klik}
      target="_blank"
      rel={REL}
      className={className || "inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:border-accent hover:text-accent"}
      title="Snacks en friet bestellen bij Kwalitaria (opent in nieuw tabblad)"
    >
      <span className="h-2 w-2 rounded-full" style={{ background: "#d52b1e" }} aria-hidden /> {label}
    </a>
  );
}

/**
 * Kleine knoppen naar bol en Amazon met onze partnerlink (klikken worden geteld).
 * Staat de bol-koppeling aan, dan wordt bol de knop "Beste bij bol" die de toppers uitklapt.
 */
export function ShopButtons({ query }: { query: string }) {
  const [open, setOpen] = useState(false);
  const bolTop = bolTopEnabled();
  return (
    <>
      <span className="inline-flex shrink-0 flex-wrap gap-1">
        {PROVIDERS.map((p) =>
          p.id === "bol" && bolTop ? (
            <button
              key={p.id}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className="inline-flex items-center gap-1 rounded-full border border-sand-200 bg-sand-100 px-2.5 py-1 text-xs font-semibold text-ink transition hover:bg-sand-200"
              title={`De best beoordeelde en populairste producten voor "${query}" bij bol`}
            >
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> Beste bij bol
              {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          ) : (
            <a
              key={p.id}
              href={affiliateUrl(p.search(query), p.id)}
              data-klik={query}
              target="_blank"
              rel={REL}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:border-accent hover:text-accent"
              title={`Zoek "${query}" bij ${p.name} (opent in nieuw tabblad)`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: PROVIDER_COLORS[p.id] }} aria-hidden /> {p.name}
            </a>
          ),
        )}
        <PartyProButton query={query} />
      </span>
      {open && (
        <div className="mt-1.5 w-full basis-full">
          <BolTopPicks query={query} searchUrl={affiliateUrl(PROVIDERS.find((p) => p.id === "bol")!.search(query), "bol")} />
        </div>
      )}
    </>
  );
}

/** Naam van een artikel met links een klein productfotootje van bol. */
export function ThumbName({ name, query, className = "" }: { name: string; query: string; className?: string }) {
  return (
    <span className={`flex min-w-0 items-center gap-2 ${className}`}>
      <BolThumb query={query} />
      <span>{name}</span>
    </span>
  );
}

/** Lijstje "Handig om te hebben" met knoppen naar bol en Amazon. */
export function GearList({ items, title = "Handig om te hebben", className = "" }: { items: Gear[]; title?: string; className?: string }) {
  if (!items.length) return null;
  return (
    <div className={className}>
      {title && (
        <h4 className="flex items-center gap-1.5 text-sm font-semibold">
          <ShoppingBag className="h-4 w-4 text-accent" /> {title}
        </h4>
      )}
      <ul className="mt-1 divide-y divide-sand-100 text-sm">
        {items.map((g) => (
          <li key={g.search} className="flex flex-wrap items-center justify-between gap-x-2 py-1.5">
            <ThumbName name={g.name} query={g.search} />
            <ShopButtons query={g.search} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Blok voor onderaan een pagina of gids, met de korte uitleg over partnerlinks. */
export function GearBlock({ items, title, intro }: { items: Gear[]; title: string; intro?: string }) {
  if (!items.length) return null;
  return (
    <section className="card mt-10 p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      {intro && <p className="mt-1 text-sm text-ink-soft">{intro}</p>}
      <GearList items={items} title="" className="mt-2" />
      <p className="mt-3 text-xs text-ink-muted">Dit zijn partnerlinks: koop je iets, dan krijgen wij soms een kleine vergoeding. Jij betaalt niets extra.</p>
    </section>
  );
}
