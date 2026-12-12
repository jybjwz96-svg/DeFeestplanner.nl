import type { MetadataRoute } from "next";
import { PARTY_TYPES } from "@/data/partyTypes";
import { GUIDES, GUIDES_UPDATED } from "@/data/guides";
import { HOLIDAY_GUIDES } from "@/data/holidayGuides";
import { abs } from "@/lib/site";
import { SHOP_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { STYLES } from "@/data/styles";
import { KIDS_AGES } from "@/data/kidsAges";

const SITE_UPDATED = "2026-12-08";

/** Openbare pagina's voor Google. Persoonlijke links (planning, wenslijst, helperlink) staan er bewust niet in. */
const PAGES: [string, number][] = [
  ["/", 1],
  ["/feesten", 0.9],
  ["/eigen-feest", 0.9],
  ["/welk-feest", 0.8],
  ["/feestkalender", 0.8],
  ["/gidsen", 0.8],
  ["/uitnodiging", 0.7],
  ["/bedankkaartje", 0.6],
  ["/wenslijst", 0.7],
  ["/wie-neemt-wat-mee", 0.7],
  ["/hoeveel-heb-ik-nodig", 0.7],
  ["/lootjes", 0.7],
  ["/spelletjes", 0.7],
  ["/bingo", 0.6],
  ["/verkleden", 0.6],
  ["/teksten", 0.6],
  ["/traktaties", 0.6],
  ["/hapjes", 0.6],
  ["/cocktails", 0.6],
  ["/inspiratie", 0.6],
  ["/suggesties", 0.6],
  ["/alles-voor-je-feest", 0.6],
  ["/zoeken", 0.5],
  ["/aanbiedingen", 0.5],
  ["/locatie-huren", 0.6],
  ["/cadeau-ideeen", 0.7],
  ["/kinderfeestjes", 0.8],
  ["/kinderfeest-thema", 0.7],
  ["/feestdagen-thuis", 0.7],
  ["/over-ons", 0.3],
  ["/contact", 0.3],
  ["/inloggen", 0.4],
  ["/privacy", 0.2],
  ["/voorwaarden", 0.2],
];

export default function sitemap(): MetadataRoute.Sitemap {
  // Vaste datum i.p.v. "nu": Google vertrouwt de datum alleen als die echt verandert wanneer de inhoud verandert.
  // Pas SITE_UPDATED aan bij grote wijzigingen.
  const now = new Date(SITE_UPDATED);
  const guides = new Date(GUIDES_UPDATED);
  return [
    ...PAGES.map(([path, priority]) => ({ url: abs(path), lastModified: now, priority })),
    ...PARTY_TYPES.map((p) => ({ url: abs(`/feesten/${p.slug}`), lastModified: now, priority: 0.8 })),
    ...GUIDES.map((g) => ({ url: abs(`/gidsen/${g.slug}`), lastModified: guides, priority: 0.7 })),
    ...SHOP_GUIDES.map((g) => ({ url: abs(shopGuidePath(g)), lastModified: now, priority: 0.7 })),
    ...KIDS_AGES.map((a) => ({ url: abs(`/kinderfeestjes/${a.slug}`), lastModified: now, priority: 0.7 })),
    ...STYLES.map((s) => ({ url: abs(`/inspiratie/${s.id}`), lastModified: now, priority: 0.6 })),
    ...HOLIDAY_GUIDES.map((g) => ({ url: abs(`/feestkalender/${g.id}`), lastModified: now, priority: 0.7 })),
  ];
}
