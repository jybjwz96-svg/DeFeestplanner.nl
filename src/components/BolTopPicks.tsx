"use client";

import { SaveProductButton } from "@/components/account/SaveProductButton";
import { useEffect, useId, useState } from "react";
import { ExternalLink, PiggyBank, ShoppingBag, Star } from "lucide-react";
import { hasBudgetHere } from "@/lib/budgetSignal";
import { affiliateUrl } from "@/lib/affiliate";
import { dupKey } from "@/lib/bolMatch";

const REL = "noopener noreferrer nofollow sponsored";

/** Staat de bol-koppeling aan? (wordt bij het bouwen bepaald, zie next.config.ts) */
export const bolTopEnabled = () => process.env.NEXT_PUBLIC_BOL_TOP === "1";

export interface Product {
  title: string;
  url: string;
  image: string | null;
  rating: number | null;
}

const memo = new Map<string, Promise<Product[]>>();
/** Toppers van bol voor een zoekterm (gedeeld geheugen per pagina, zodat elke term maar één keer wordt opgehaald). */
export const loadBolTop = (q: string, voordelig = false) => load(q, voordelig);

function load(q: string, voordelig: boolean): Promise<Product[]> {
  const key = `${voordelig ? "voordelig:" : ""}${q}`;
  let p = memo.get(key);
  if (!p) {
    // "|" scheidt stijl en artikel; in het pad als "~" zodat het webadres netjes blijft.
    p = fetch(`/api/bol/top/${voordelig ? "voordelig" : "beste"}/${encodeURIComponent(q.toLowerCase().replace("|", "~"))}`)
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
    load(query, voordelig).then((p) => alive && setProducts(p.slice(0, 4)));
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
            <li key={p.url} className="relative">
              <SaveProductButton title={p.title} url={p.url} imageUrl={p.image} className="absolute right-1 top-1 z-10" />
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

/**
 * Artikelen die in de checklist meteen één aanbevolen bol-product met foto krijgen
 * (de meest gebruikte spullen die je echt online koopt). Bij de rest blijft het de knop "Beste bij bol".
 */
export const FEATURED_ARTICLES = new Set([
  "ballonnen-mix", "cijferballon", "ballonnenboog", "slinger-letters", "slinger-vlaggetjes", "persoonlijke-banner",
  "tafelkleed", "tafelloper", "tafeldecoratie-set", "confetti", "cadeautafel", "kinderdecoratie", "kerstdecoratie",
  "sinterklaas-decoratie", "lichtsnoer", "lichtgordijn", "led-kaarsen", "waxinelichtjes", "discolamp",
  "bluetooth-speaker", "fotowand", "polaroid", "gastenboek", "feestservies", "bekers-herbruikbaar", "borden-bio",
  "servetten", "champagneglazen", "statafel", "klapstoel", "partytent-3x6", "pinata", "uitdeelcadeautjes",
  "valentijn-decoratie", "hartjesballonnen", "rozenblaadjes", "nieuwjaarsdecoratie", "lichtsnoer-binnen", "vuurwerkbrillen",
]);

/**
 * Welke producten al als "Onze keuze" op de pagina staan (product -> kaartje), zodat twee
 * artikelen nooit hetzelfde (of bijna hetzelfde) product aanraden.
 */
const claimed = new Map<string, string>();
function claim(products: Product[], owner: string): Product | null {
  for (const p of products) {
    const k = dupKey(p.title) || p.url;
    const by = claimed.get(k);
    if (by === undefined || by === owner) {
      claimed.set(k, owner);
      return p;
    }
  }
  return null;
}
function release(owner: string) {
  for (const [k, by] of claimed) if (by === owner) claimed.delete(k);
}

/**
 * Eén uitgelicht product ("Onze keuze bij bol") met foto en duidelijke knop. Laadt pas als het
 * kaartje in beeld komt, zodat een lange checklist niet tientallen verzoeken tegelijk doet.
 * Geen geschikt product gevonden? Dan tonen we niets (de gewone knoppen staan er al).
 */
export function BolFeatured({ query, klik }: { query: string; klik: string }) {
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const owner = useId();
  useEffect(() => {
    if (!el) return;
    let alive = true;
    const start = () => load(query, hasBudgetHere()).then((p) => alive && setProduct(claim(p, owner)));
    if (typeof IntersectionObserver === "undefined") {
      start();
      return () => {
        alive = false;
        release(owner);
      };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => {
      alive = false;
      io.disconnect();
      release(owner);
    };
  }, [el, query, owner]);

  if (product === null) return null;
  return (
    <div ref={setEl} className="basis-full">
      {product === undefined ? (
        <div className="h-14 animate-pulse rounded-2xl bg-sand-100" aria-hidden />
      ) : (
        <a
          href={affiliateUrl(product.url, "bol")}
          data-klik={klik}
          target="_blank"
          rel={REL}
          className="group flex items-center gap-3 rounded-2xl border border-sand-200 bg-white p-1.5 pr-2.5 transition hover:border-accent sm:max-w-md"
          title={product.title}
        >
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-xl bg-white object-contain" />
          ) : (
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sand-100">
              <ExternalLink className="h-4 w-4 text-ink-muted" />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-accent">Onze keuze</span>
            <span className="line-clamp-2 text-xs font-medium text-ink [overflow-wrap:anywhere]">{product.title}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-white transition group-hover:bg-accent-dark">
            Bekijk <ExternalLink className="h-3 w-3" />
          </span>
        </a>
      )}
    </div>
  );
}

/**
 * Klein productfotootje naast een artikel in een lijst (themapagina's, verkleden, gidsen).
 * Toont de foto van het best passende bol-product en linkt daarheen. Laadt pas als de regel
 * bijna in beeld komt; dezelfde zoekterm wordt maar één keer opgehaald (en door het CDN bewaard).
 * Het vakje heeft altijd dezelfde maat, zodat de lijst niet verspringt.
 */
export function BolThumb({ query, className = "" }: { query: string; className?: string }) {
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [el, setEl] = useState<HTMLSpanElement | null>(null);
  const enabled = bolTopEnabled();
  useEffect(() => {
    if (!el || !enabled) return;
    let alive = true;
    const start = () => load(query, hasBudgetHere()).then((p) => alive && setProduct(p.find((x) => x.image) ?? null));
    if (typeof IntersectionObserver === "undefined") {
      start();
      return () => {
        alive = false;
      };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => {
      alive = false;
      io.disconnect();
    };
  }, [el, query, enabled]);

  if (!enabled) return null;
  const box = `grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-sand-200 bg-white ${className}`;
  if (!product?.image) {
    return (
      <span ref={setEl} className={`${box} ${product === undefined ? "animate-pulse bg-sand-100" : "bg-sand-50"}`} aria-hidden>
        {product === null && <ShoppingBag className="h-4 w-4 text-sand-400" />}
      </span>
    );
  }
  return (
    <a href={affiliateUrl(product.url, "bol")} data-klik={query} target="_blank" rel={REL} className={`${box} transition hover:border-accent`} title={product.title}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={product.image} alt={product.title} loading="lazy" decoding="async" width={40} height={40} className="h-full w-full object-contain p-0.5" />
    </a>
  );
}
