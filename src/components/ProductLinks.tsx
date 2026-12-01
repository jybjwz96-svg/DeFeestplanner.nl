"use client";

import { ExternalLink, Info, Search } from "lucide-react";
import type { Article, ProductLink } from "@/lib/types";
import { AFFILIATE_DISCLAIMER, PROVIDERS, affiliateUrl, hasAffiliate, providerName } from "@/lib/affiliate";

const REL = "noopener noreferrer nofollow sponsored";

/**
 * Productaanbevelingen bij een artikel. Echte productlinks uit de database gaan voor;
 * anders tonen we zoeklinks naar webshops (met de feeststijl in de zoekterm voor decoratie).
 * Nooit prijzen of voorraad.
 */
export function ProductLinks({ article, links, styleWord, compact = false }: { article: Article; links: ProductLink[]; styleWord?: string; compact?: boolean }) {
  const query = article.category === "decoratie" && styleWord ? `${styleWord} ${article.searchQuery}` : article.searchQuery;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {links.map((l) => (
        <a
          key={l.id}
          href={affiliateUrl(l.url, l.provider)}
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
      {PROVIDERS.filter((p) => !links.some((l) => l.provider === p.id)).map((p) => (
        <a
          key={p.id}
          href={affiliateUrl(p.search(query), p.id)}
          target="_blank"
          rel={REL}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:bg-sand-100 hover:text-ink ${compact ? "" : "border border-transparent"}`}
          title={`Zoek "${query}" bij ${p.name} (opent in nieuw tabblad)`}
        >
          <Search className="h-3 w-3" /> {links.length ? "Alternatieven bij" : "Zoek bij"} {p.name}
        </a>
      ))}
    </div>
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
