"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Info, Search, ShoppingBag, ShoppingBasket, Star, Truck } from "lucide-react";
import { BolFeatured, BolTopPicks, FEATURED_ARTICLES, bolTopEnabled } from "./BolTopPicks";
import { KwalitariaButton, PartyProButton } from "./ShopButtons";
import { kwalitariaFits, shopSearchUrl, shopsForCategory } from "@/lib/shops";
import type { Article, ProductLink } from "@/lib/types";
import { AFFILIATE_DISCLAIMER, PROVIDER_COLORS, PROVIDERS, RENTAL_PROVIDERS, affiliateUrl, hasAffiliate, isRentalProvider, providerName } from "@/lib/affiliate";

const REL = "noopener noreferrer nofollow sponsored";

/**
 * Productaanbevelingen bij een artikel. Echte productlinks uit de database gaan voor;
 * anders tonen we zoeklinks naar webshops (met de feeststijl in de zoekterm voor decoratie).
 * Nooit prijzen of voorraad.
 */
export type LinkMode = "kopen" | "huren" | "beide";

/**
 * Eten en vers drinken: dat bestel je niet bij bol of Amazon. Daar tonen we geen webwinkels,
 * alleen een tip (supermarkt, bakker, cateraar). Spullen zoals een barbecue of houtskool en
 * houdbare dingen (snoep, wijn, pepernoten) houden hun winkelknoppen gewoon.
 */
export const NO_WEBSHOP_ARTICLES = new Set([
  "bbq-vlees", "bbq-vega", "bbq-catering", "salades-brood", "hapjes", "bittergarnituur", "buffet", "foodtruck", "zelf-koken",
  "taart", "bruidstaart", "gebak", "traktaties", "kerstdiner", "oliebollen", "soep", "paasbrunch", "ijs", "frisdrank", "bier",
  "warme-dranken",
]);

/**
 * Diensten en dingen die je zelf doet: daar is een webwinkel-zoekopdracht onzin (bol toont dan
 * willekeurige producten). We tonen een tip, en waar dat helpt een zoeklink naar aanbieders in de buurt.
 */
export const SERVICE_ARTICLES: Record<string, { tip: string; search?: string }> = {
  playlist: { tip: "Gratis zelf te maken, zie Muziek bij je feest" },
  dj: { tip: "Boek je bij een DJ in de buurt", search: "dj boeken feest" },
  goochelaar: { tip: "Boek je bij een entertainer in de buurt", search: "kinderentertainer boeken" },
  groepsactiviteit: { tip: "Reserveer je bij een aanbieder in de buurt", search: "groepsuitje workshop" },
  vergunning: { tip: "Regel je bij je gemeente", search: "evenementenvergunning gemeente aanvragen" },
};

/** Hoort dit artikel in de supermarkt of bij de cateraar in plaats van een webwinkel? */
export function noWebshop(article: { slug?: string; category: string }, custom = false): boolean {
  return article.slug ? NO_WEBSHOP_ARTICLES.has(article.slug) : custom && article.category === "catering";
}

/** Welke links passen bij een status: kopen, huren, of (nog niet besloten) allebei voor zover mogelijk. */
export function linkModeFor(status: string, article: Pick<Article, "canBuy" | "canRent">): LinkMode {
  if (status === "kopen") return "kopen";
  if (status === "huren") return "huren";
  return article.canBuy && article.canRent ? "beide" : article.canRent ? "huren" : "kopen";
}

/**
 * `simple`: rustige weergave voor lange lijsten (checklist, boodschappen). Alleen bol staat er direct;
 * Amazon, PartyPro en andere winkels zitten achter één knop "Andere winkels".
 */
export function ProductLinks({ article, links: allLinks, styleWord, compact = false, mode = "kopen", custom = false, simple = false, partyType }: { article: Pick<Article, "category" | "searchQuery" | "canRent"> & { slug?: string }; links: ProductLink[]; styleWord?: string; compact?: boolean; mode?: LinkMode; custom?: boolean; simple?: boolean; partyType?: string | null }) {
  const styled = article.category === "decoratie" && !!styleWord;
  const query = styled ? `${styleWord} ${article.searchQuery}` : article.searchQuery;
  // Voor de bol-toppers stijl en artikel apart ("disco|ballonnen"): het product moet over het artikel gaan.
  const bolQuery = styled ? `${styleWord}|${article.searchQuery}` : article.searchQuery;
  const food = noWebshop(article, custom);
  const service = article.slug ? SERVICE_ARTICLES[article.slug] : undefined;
  const buy = mode !== "huren";
  // Eten en diensten: geen zoekknoppen naar webwinkels (eigen productlinks uit /beheer blijven wel staan).
  const shops = buy && !food && !service;
  // Ook bij "kopen" een huurknop als het artikel goed te huur is (disco, geluid, partytent): huren is vaak handiger.
  const rent = !!article.canRent;
  const links = allLinks.filter((l) => (isRentalProvider(l.provider) ? rent : buy));
  const [bolOpen, setBolOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(!simple);
  // Naam voor de klikteller (GoatCounter). Eigen artikelen van bezoekers tellen we zonder naam.
  const klik = custom ? "eigen artikel" : article.searchQuery;
  // Eén aanbevolen bol-product met foto bij de meest gebruikte artikelen (niet in compacte lijsten).
  const featured = shops && !compact && !custom && !links.length && bolTopEnabled() && !!article.slug && FEATURED_ARTICLES.has(article.slug);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {featured && !bolOpen && <BolFeatured query={bolQuery} klik={klik} />}
      {/* Uitgelichte producten (met foto of omschrijving) als kaartje met duidelijke knop */}
      {links
        .filter((l) => l.imageUrl || l.label)
        .map((l) => (
          <a
            key={`kaart-${l.id}`}
            href={affiliateUrl(l.url, l.provider)}
            data-klik={klik}
            target="_blank"
            rel={REL}
            className="group flex w-full items-center gap-3 rounded-2xl border border-sand-200 bg-white p-2 pr-3 transition hover:border-accent sm:w-auto sm:min-w-72"
          >
            {l.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={l.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-xl bg-sand-50 object-contain" loading="lazy" />
            ) : (
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-sand-100 text-ink-muted">
                <ExternalLink className="h-4 w-4" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{l.label || `Aanrader bij ${providerName(l.provider)}`}</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
                <ProviderDot id={l.provider} /> {providerName(l.provider)} · onze tip
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-white transition group-hover:bg-accent-dark">
              Bekijk <ExternalLink className="h-3 w-3" />
            </span>
          </a>
        ))}
      {links.filter((l) => !l.imageUrl && !l.label).map((l) => (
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
            className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white py-1 pl-1 pr-3 text-xs font-semibold text-ink shadow-sm transition hover:-translate-y-px hover:border-sand-400 hover:shadow"
            title={`Zoek verhuurders voor "${article.searchQuery}" (opent in nieuw tabblad)`}
          >
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#4f7092] text-white" aria-hidden>
              <Truck className="h-3 w-3" />
            </span> {mode === "kopen" ? "Of huren" : `Zoek ${p.name} in de buurt`}
          </a>
        ))}
      {service && (
        <span className="inline-flex flex-wrap items-center gap-1 px-1 py-1 text-xs text-ink-muted">
          <Info className="h-3 w-3" /> {service.tip}
          {service.search && (
            <a href={`https://www.google.com/search?q=${encodeURIComponent(service.search)}`} target="_blank" rel="noopener noreferrer nofollow" className="ml-1 font-semibold text-accent hover:underline">
              Zoek in de buurt
            </a>
          )}
        </span>
      )}
      {buy && food && (
        <span className="inline-flex items-center gap-1 px-1 py-1 text-xs text-ink-muted">
          <ShoppingBasket className="h-3 w-3" /> Haal je bij de supermarkt, bakker of cateraar
        </span>
      )}
      {buy && food && kwalitariaFits({ slug: article.slug, query: article.searchQuery, partyType }) && (
        <KwalitariaButton klik={klik} label="Snelle hap bij Kwalitaria" />
      )}
      {shops && PROVIDERS.filter((p, i) => !links.some((l) => l.provider === p.id) && (moreOpen || i === 0)).map((p) =>
        p.id === "bol" && bolTopEnabled() ? (
          <button
            key={p.id}
            type="button"
            onClick={() => setBolOpen((v) => !v)}
            aria-expanded={bolOpen}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 py-1 pl-1 pr-3 text-xs font-semibold text-ink shadow-sm transition hover:-translate-y-px hover:shadow"
            title={`De best beoordeelde en populairste producten voor "${query}" bij bol`}
          >
            <span className="grid h-5 w-5 place-items-center rounded-full bg-amber-400 text-white" aria-hidden>
              <Star className="h-3 w-3 fill-white" />
            </span>
            {links.length ? "Alternatieven bij bol" : "Beste bij bol"}
            {bolOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        ) : (
        <a
          key={p.id}
          href={affiliateUrl(p.search(query), p.id)}
          data-klik={klik}
          target="_blank"
          rel={REL}
          className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white py-1 pl-1 pr-3 text-xs font-semibold text-ink shadow-sm transition hover:-translate-y-px hover:border-sand-400 hover:shadow"
          title={`Zoek "${query}" bij ${p.name} (opent in nieuw tabblad)`}
        >
          <ProviderBadge id={p.id} /> {links.length ? "Alternatieven bij" : simple && !moreOpen ? "Bekijk bij" : <span className="hidden sm:inline">Zoek bij</span>} {p.name}
        </a>
        ),
      )}
      {shops && moreOpen && (
        <PartyProButton
          query={query}
          category={article.category}
          className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white py-1 pl-1 pr-3 text-xs font-semibold text-ink shadow-sm transition hover:-translate-y-px hover:border-sand-400 hover:shadow"
        />
      )}
      {shops && moreOpen && <MoreShops category={article.category} query={query} startOpen={simple} />}
      {shops && !moreOpen && (
        <button type="button" onClick={() => setMoreOpen(true)} className="inline-flex items-center gap-1 rounded-full border border-dashed border-sand-300 px-2.5 py-1 text-xs font-semibold text-ink-soft transition hover:border-sand-400 hover:bg-white hover:text-ink" aria-expanded={false}>
          <ChevronDown className="h-3 w-3" /> Andere winkels
        </button>
      )}
      {shops && bolOpen && <BolTopPicks query={bolQuery} klik={custom ? klik : undefined} searchUrl={affiliateUrl(PROVIDERS.find((p) => p.id === "bol")!.search(query), "bol")} />}
    </div>
  );
}

/** Rond knopje in de huiskleur van de winkel met een winkeltasje erin. */
function ProviderBadge({ id }: { id: string }) {
  const c = PROVIDER_COLORS[id];
  return (
    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink-muted text-white" style={c ? { background: c } : undefined} aria-hidden>
      <ShoppingBag className="h-3 w-3" />
    </span>
  );
}

/** Klein gekleurd stipje in de huiskleur van de winkel, zodat je in één oogopslag ziet waar je heen gaat. */
export function ProviderDot({ id }: { id: string }) {
  const c = PROVIDER_COLORS[id];
  return c ? <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: c }} aria-hidden /> : <Search className="h-3 w-3" />;
}

/** Overige winkels uit de centrale lijst (src/lib/shops.ts), achter een knop "Meer winkels". */
function MoreShops({ category, query, startOpen = false }: { category: string; query: string; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const shops = shopsForCategory(category);
  if (!shops.length) return null;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1 rounded-full border border-dashed border-sand-300 px-2.5 py-1 text-xs font-semibold text-ink-soft transition hover:border-sand-400 hover:bg-white hover:text-ink" aria-expanded={false}>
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
