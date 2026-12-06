"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Info, Search, Star, Truck } from "lucide-react";
import { BolTopPicks, bolTopEnabled } from "./BolTopPicks";
import { shopSearchUrl, shopsForCategory } from "@/lib/shops";
import type { Article, ProductLink } from "@/lib/types";
import { AFFILIATE_DISCLAIMER, PROVIDERS, RENTAL_PROVIDERS, affiliateUrl, hasAffiliate, isRentalProvider, providerName } from "@/lib/affiliate";

const REL = "noopener noreferrer nofollow sponsored";

/**
 * Productaanbevelingen bij een artikel. Echte productlinks uit de database gaan voor;
 * anders tonen we zoeklinks naar webshops (met de feeststijl in de zoekterm voor decoratie).
 * Nooit prijzen of voorraad.
 */
export type LinkMode = "kopen" | "huren" | "beide";

/** Welke links passen bij een status: kopen, huren, of (nog niet besloten) allebei voor zover mogelijk. */
export function linkModeFor(status: string, article: Pick<Article, "canBuy" | "canRent">): LinkMode {
  if (status === "kopen") return "kopen";
  if (status === "huren") return "huren";
  return article.canBuy && article.canRent ? "beide" : article.canRent ? "huren" : "kopen";
}

export function ProductLinks({ article, links: allLinks, styleWord, compact = false, mode = "kopen", custom = false }: { article: Pick<Article, "category" | "searchQuery" | "canRent">; links: ProductLink[]; styleWord?: string; compact?: boolean; mode?: LinkMode; custom?: boolean }) {
  const query = article.category === "decoratie" && styleWord ? `${styleWord} ${article.searchQuery}` : article.searchQuery;
  const buy = mode !== "huren";
  const rent = mode !== "kopen" && article.canRent;
  const links = allLinks.filter((l) => (isRentalProvider(l.provider) ? rent : buy));
  const [bolOpen, setBolOpen] = useState(false);
  // Naam voor de klikteller (GoatCounter). Eigen artikelen van bezoekers tellen we zonder naam.
  const klik = custom ? "eigen artikel" : article.searchQuery;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {links.map((l) => (
        <a
          key={l.id}
          href={affiliateUrl(l.url, l.provider)}
          data-klik={klik}
          target="_blank"
          rel={REL}
          className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 bg-white py-1 pl-1 pr-3 text-xs font-semibold text-ink transition hover:border-accent hover:text-accent"
          title={l.label || `Bekijk bij ${providerName(l.provider)}`}
        >
          {l.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={l.imageUrl} alt="" className="h-6 w-6 rounded-full object-cover" loading="lazy" />
          ) : (
            <span className="grid h-6 w-6 place-items-center rounded-full bg-sand-100">
              <ExternalLink className="h-3 w-3" />
            </span>
          )}
          Bekijk bij {providerName(l.provider)}
        </a>
      ))}
      {rent &&
        RENTAL_PROVIDERS.filter((p) => !links.some((l) => l.provider === p.id)).map((p) => (
          <a
            key={p.id}
            href={p.search(article.searchQuery)}
            target="_blank"
            rel={REL}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:bg-sand-100 hover:text-ink"
            title={`Zoek verhuurders voor "${article.searchQuery}" (opent in nieuw tabblad)`}
          >
            <Truck className="h-3 w-3" /> Zoek {p.name} in de buurt
          </a>
        ))}
      {buy && PROVIDERS.filter((p) => !links.some((l) => l.provider === p.id)).map((p) =>
        p.id === "bol" && bolTopEnabled() ? (
          <button
            key={p.id}
            type="button"
            onClick={() => setBolOpen((v) => !v)}
            aria-expanded={bolOpen}
            className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold text-ink transition hover:bg-sand-200"
            title={`De best beoordeelde en populairste producten voor "${query}" bij bol`}
          >
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {links.length ? "Alternatieven bij bol" : "Beste bij bol"}
            {bolOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        ) : (
        <a
          key={p.id}
          href={affiliateUrl(p.search(query), p.id)}
          data-klik={klik}
          target="_blank"
          rel={REL}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:bg-sand-100 hover:text-ink ${compact ? "" : "border border-transparent"}`}
          title={`Zoek "${query}" bij ${p.name} (opent in nieuw tabblad)`}
        >
          <Search className="h-3 w-3" /> {links.length ? "Alternatieven bij" : <span className="hidden sm:inline">Zoek bij</span>} {p.name}
        </a>
        ),
      )}
      {buy && <MoreShops category={article.category} query={query} />}
      {buy && bolOpen && <BolTopPicks query={query} klik={custom ? klik : undefined} searchUrl={affiliateUrl(PROVIDERS.find((p) => p.id === "bol")!.search(query), "bol")} />}
    </div>
  );
}

/** Overige winkels uit de centrale lijst (src/lib/shops.ts), achter een knop "Meer winkels". */
function MoreShops({ category, query }: { category: string; query: string }) {
  const [open, setOpen] = useState(false);
  const shops = shopsForCategory(category);
  if (!shops.length) return null;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-ink-muted transition hover:bg-sand-100 hover:text-ink" aria-expanded={false}>
        <ChevronDown className="h-3 w-3" /> Meer<span className="hidden sm:inline"> winkels</span>
      </button>
    );
  }
  return (
    <>
      {shops.map((s) => (
        <a
          key={s.id}
          href={shopSearchUrl(s, query)}
          target="_blank"
          rel={REL}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:bg-sand-100 hover:text-ink"
          title={`Zoek "${query}" bij ${s.name} (opent in nieuw tabblad)`}
        >
          <Search className="h-3 w-3" /> {s.name}
          {s.adult && <span className="ml-0.5 rounded bg-sand-100 px-1 text-[10px] font-semibold">18+</span>}
        </a>
      ))}
    </>
  );
}

/** Disclaimer; alleen tonen als er affiliate-links (kunnen) zijn. */
export function AffiliateNotice({ always = false, className = "" }: { always?: boolean; className?: string }) {
  const active = always || PROVIDERS.some((p) => hasAffiliate(p.id));
  if (!active) return null;
  return (
    <p className={`flex items-start gap-2 text-xs leading-relaxed text-ink-muted ${className}`}>
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      {AFFILIATE_DISCLAIMER}
    </p>
  );
}
