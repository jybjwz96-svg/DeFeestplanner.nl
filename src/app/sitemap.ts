import type { MetadataRoute } from "next";
import { PARTY_TYPES } from "@/data/partyTypes";
import { GUIDES } from "@/data/guides";
import { HOLIDAY_GUIDES } from "@/data/holidayGuides";
import { abs } from "@/lib/site";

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
  ["/aanbiedingen", 0.5],
  ["/locatie-huren", 0.6],
  ["/over-ons", 0.3],
  ["/privacy", 0.2],
  ["/voorwaarden", 0.2],
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...PAGES.map(([path, priority]) => ({ url: abs(path), lastModified: now, priority })),
    ...PARTY_TYPES.map((p) => ({ url: abs(`/feesten/${p.slug}`), lastModified: now, priority: 0.8 })),
    ...GUIDES.map((g) => ({ url: abs(`/gidsen/${g.slug}`), lastModified: now, priority: 0.7 })),
    ...HOLIDAY_GUIDES.map((g) => ({ url: abs(`/feestkalender/${g.id}`), lastModified: now, priority: 0.7 })),
  ];
}
