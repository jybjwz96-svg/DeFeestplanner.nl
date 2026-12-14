/**
 * Winkels waarvan we klikken tellen op de winkelknoppen (GoatCounter-gebeurtenis "klik-<winkel>/...").
 * Bol en Amazon staan vast; de rest komt uit de winkellijst in ./shops.ts, zodat een nieuwe
 * winkel daar vanzelf ook meetelt. Gedeeld door de klikteller (browser) en de beheerpagina (server).
 */
import { SHOPS as SHOP_LIST } from "./shops";

export interface ClickShop {
  id: string;
  name: string;
  hosts: RegExp;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const CLICK_SHOPS: ClickShop[] = [
  { id: "bol", name: "Bol", hosts: /(^|\.)bol\.com$/ },
  { id: "amazon", name: "Amazon", hosts: /(^|\.)amazon\.(nl|com|de)$/ },
  ...SHOP_LIST.filter((s) => s.domain && s.id !== "bol" && s.id !== "amazon").map((s) => ({
    id: s.id,
    name: s.name,
    hosts: new RegExp(`(^|\\.)${escape(s.domain)}$`),
  })),
];

/** Nette winkelnaam bij een id uit "klik-<id>/...". */
export function clickShopName(id: string): string {
  return CLICK_SHOPS.find((s) => s.id === id)?.name ?? id.charAt(0).toUpperCase() + id.slice(1);
}

/** Daisycon-campagne-id (si in de partnerlink) -> domein van de winkel, voor de klikteller. */
export const DAISYCON_CAMPAIGNS: Record<string, string> = Object.fromEntries(
  SHOP_LIST.flatMap((s) => {
    if (!s.daisycon) return [];
    const si = new URL(s.daisycon).searchParams.get("si");
    return si ? [[si, s.domain]] : [];
  }),
);
