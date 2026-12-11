import { GUIDES } from "@/data/guides";
import { PARTY_TYPES } from "@/data/partyTypes";
import { SHOP_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { SHOP_GUIDE_PHOTOS } from "@/data/shopGuidePhotos";
import { HERO_PHOTO, STYLES } from "@/data/styles";
import { abs } from "@/lib/site";

/**
 * Pinterest: staande pin-plaatjes (1000 x 1500) per gids, feest, ideeënpagina en feeststijl.
 * Het plaatje staat op /pin/<soort>/<slug> en wordt gebruikt door de knop "Bewaar op Pinterest".
 */
export const PIN_SIZE = { width: 1000, height: 1500 };
export type PinKind = "gids" | "feest" | "idee" | "stijl";

export interface PinCard {
  kind: PinKind;
  slug: string;
  /** Klein label boven de titel, bijv. "Gids" of "Kinderfeest-thema". */
  label: string;
  title: string;
  /** Eén korte regel onder de titel. */
  subtitle: string;
  /** Tekst op de knop onderaan het plaatje. */
  cta: string;
  /** Unsplash-foto (zonder breedte), of null: dan een plaatje zonder foto. */
  photo: string | null;
  /** Pagina op de site waar de pin naartoe linkt. */
  path: string;
  /** Beschrijving die Pinterest bij de pin zet. */
  description: string;
}

const unsplashId = (id: string) => `https://images.unsplash.com/${id.startsWith("photo-") ? id : `photo-${id}`}`;
const baseUrl = (url: string | null | undefined) => (url ? url.split("?")[0] : null);

const IDEE_LABEL: Record<string, string> = { cadeau: "Cadeau-ideeën", thema: "Kinderfeest-thema", feestdag: "Feestdag thuis vieren", verkleden: "Verkleedideeën" };
const IDEE_SUB: Record<string, string> = { cadeau: "Handige ideeën op een rij", thema: "Gratis ideeën, spelletjes en checklist", feestdag: "Gratis ideeën en checklist", verkleden: "Ideeën om te kopen of zelf te maken" };
/** Gidsen zonder eigen feest: foto van een passend feest, zodat niet alle pins dezelfde foto hebben. */
const GUIDE_PARTY: Record<string, string> = { "hoeveel-eten-en-drinken-per-persoon": "zomerfeest", "budget-voor-een-feest": "verjaardagsfeest", "uitnodiging-versturen-tips": "bruiloft" };
const IDEE_CTA: Record<string, string> = { cadeau: "Bekijk de ideeën", thema: "Bekijk het thema", feestdag: "Bekijk de ideeën", verkleden: "Bekijk de kostuums" };

/** Foto bij een gids: die van het feest waar de gids naar verwijst, anders de algemene feestfoto. */
function guidePhoto(guide: string, href: string): string {
  const slug = GUIDE_PARTY[guide] ?? href.match(/^\/feesten\/([a-z0-9-]+)/)?.[1] ?? href.match(/[?&]feest=([a-z0-9-]+)/)?.[1];
  const party = slug ? PARTY_TYPES.find((p) => p.slug === slug) : undefined;
  return baseUrl(party?.imageUrl) ?? unsplashId(HERO_PHOTO.id);
}

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const withSite = (s: string) => clip(`${s} Gratis checklist en tips op De Feestplanners.`, 480);

export function pinCard(kind: string, slug: string): PinCard | null {
  if (kind === "gids") {
    const g = GUIDES.find((x) => x.slug === slug);
    if (!g) return null;
    return { kind, slug, label: "Gids", title: g.title, subtitle: `${g.steps.length} stappen · gratis checklist`, cta: "Lees de gids", photo: guidePhoto(g.slug, g.cta.href), path: `/gidsen/${g.slug}`, description: withSite(g.description) };
  }
  if (kind === "feest") {
    const p = PARTY_TYPES.find((x) => x.slug === slug);
    if (!p) return null;
    return { kind, slug, label: "Feest plannen", title: `${p.name} organiseren`, subtitle: p.tagline, cta: "Maak je checklist", photo: baseUrl(p.imageUrl), path: `/feesten/${p.slug}`, description: withSite(`${p.name} organiseren? ${p.tagline}.`) };
  }
  if (kind === "idee") {
    const g = SHOP_GUIDES.find((x) => x.slug === slug);
    if (!g) return null;
    const ph = SHOP_GUIDE_PHOTOS[g.slug];
    return { kind, slug, label: IDEE_LABEL[g.kind] ?? "Ideeën", title: g.title, subtitle: IDEE_SUB[g.kind] ?? g.group, cta: IDEE_CTA[g.kind] ?? "Bekijk de ideeën", photo: ph ? unsplashId(ph.id) : null, path: shopGuidePath(g), description: withSite(g.description) };
  }
  if (kind === "stijl") {
    const s = STYLES.find((x) => x.id === slug);
    if (!s) return null;
    const ph = s.photos[0];
    return { kind, slug, label: "Feeststijl", title: `${s.name} feest`, subtitle: s.tagline, cta: "Bekijk de stijl", photo: ph ? unsplashId(ph.id) : null, path: `/inspiratie/${s.id}`, description: withSite(`Een feest in ${s.name.toLowerCase()}-stijl: ${s.tagline.toLowerCase()}. Versiering, hapjes, cocktails en sfeer.`) };
  }
  return null;
}

/** Alle pins, voor het vooraf maken van de plaatjes. */
export function allPins(): { soort: PinKind; slug: string }[] {
  return [
    ...GUIDES.map((g) => ({ soort: "gids" as const, slug: g.slug })),
    ...PARTY_TYPES.map((p) => ({ soort: "feest" as const, slug: p.slug })),
    ...SHOP_GUIDES.map((g) => ({ soort: "idee" as const, slug: g.slug })),
    ...STYLES.map((s) => ({ soort: "stijl" as const, slug: s.id })),
  ];
}

export const pinImagePath = (kind: PinKind, slug: string) => `/pin/${kind}/${slug}`;

/** Link die Pinterest opent om de pagina met het staande plaatje te bewaren. */
export function pinterestSaveUrl(card: Pick<PinCard, "kind" | "slug" | "path" | "description">): string {
  const q = new URLSearchParams({ url: abs(card.path), media: abs(pinImagePath(card.kind, card.slug)), description: card.description });
  return `https://www.pinterest.com/pin/create/button/?${q.toString()}`;
}
