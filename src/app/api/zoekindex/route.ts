import { PARTY_TYPES } from "@/data/partyTypes";
import { GUIDES } from "@/data/guides";
import { HOLIDAY_GUIDES } from "@/data/holidayGuides";
import { SHOP_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { STYLES } from "@/data/styles";
import { KIDS_AGES } from "@/data/kidsAges";
import { NAV_GROUPS } from "@/lib/nav";
import type { SearchItem } from "@/lib/siteSearch";

/** Lijst voor de zoekbalk. Vast bestand: wordt bij het bouwen gemaakt en daarna alleen nog doorgegeven. */
export const dynamic = "force-static";

const KIND: Record<string, string> = { cadeau: "Cadeau-ideeën", thema: "Kinderfeest-thema", feestdag: "Feestdag", verkleden: "Verkleden" };
const cut = (s: string) => s.slice(0, 160);

export function GET() {
  const items: SearchItem[] = [
    ...PARTY_TYPES.map((p) => ({ t: p.name, h: `/feesten/${p.slug}`, e: "🎉", k: "Feest", w: cut(`${p.tagline} ${p.slug}`) })),
    ...NAV_GROUPS.flatMap((g) => g.items.map(([e, h, t, d]) => ({ t, h, e, k: g.label, w: d }))),
    ...SHOP_GUIDES.map((g) => ({ t: g.short, h: shopGuidePath(g), e: g.emoji, k: KIND[g.kind] ?? "Ideeën", w: cut(`${g.title} ${g.group} ${g.description}`) })),
    ...GUIDES.map((g) => ({ t: g.short, h: `/gidsen/${g.slug}`, e: g.emoji, k: "Gids", w: cut(`gids feestgids stappenplan tips ${g.title} ${g.description}`) })),
    ...KIDS_AGES.map((a) => ({ t: a.title, h: `/kinderfeestjes/${a.slug}`, e: "🎈", k: "Kinderfeestje", w: cut(`kinderfeest ${a.h1}`) })),
    ...HOLIDAY_GUIDES.map((g) => ({ t: g.seoTitle, h: `/feestkalender/${g.id}`, e: "📅", k: "Feestdag", w: cut(g.description) })),
    ...STYLES.map((s) => ({ t: s.name, h: `/inspiratie/${s.id}`, e: "🎨", k: "Stijl", w: cut(`stijl decoratie ${s.tagline}`) })),
    { t: "Feestkalender", h: "/feestkalender", e: "📅", k: "Feestdagen", w: "kalender data feestdagen" },
    { t: "Contact", h: "/contact", e: "✉️", k: "Over ons", w: "mail vraag instagram tiktok" },
  ];
  return Response.json(items, { headers: { "cache-control": "public, max-age=3600" } });
}
