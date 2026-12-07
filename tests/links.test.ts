import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GUIDES } from "@/data/guides";
import { HOLIDAY_GUIDES } from "@/data/holidayGuides";
import { OCCASIONS } from "@/data/seasons";
import { PARTY_TYPES } from "@/data/partyTypes";
import sitemap from "@/app/sitemap";

/** Bestaat er een pagina voor dit pad? (dynamische segmenten tellen mee) */
function routeExists(href: string): boolean {
  const clean = href.split(/[?#]/)[0];
  if (clean === "/") return true;
  const parts = clean.split("/").filter(Boolean);
  if (parts[0] === "feesten" && parts[1]) return PARTY_TYPES.some((p) => p.slug === parts[1]);
  let dir = path.join(process.cwd(), "src/app");
  for (const part of parts) {
    const direct = path.join(dir, part);
    if (fs.existsSync(direct)) dir = direct;
    else {
      const dyn = fs.readdirSync(dir).find((d) => d.startsWith("["));
      if (!dyn) return false;
      dir = path.join(dir, dyn);
    }
  }
  return fs.existsSync(path.join(dir, "page.tsx"));
}

describe("interne links", () => {
  it("gidsen en feestkalender linken naar bestaande pagina's", () => {
    const hrefs = [
      ...GUIDES.flatMap((g) => [g.cta.href, ...g.related.map((r) => r.href)]),
      ...HOLIDAY_GUIDES.flatMap((g) => g.links.map((l) => l.href)),
      ...OCCASIONS.map((o) => o.href),
    ];
    for (const h of hrefs) expect(routeExists(h), h).toBe(true);
  });
  it("elke feestdag heeft tips, en de sitemap bevat alleen bestaande pagina's", () => {
    for (const o of OCCASIONS) expect(HOLIDAY_GUIDES.some((g) => g.id === o.id), o.id).toBe(true);
    for (const u of sitemap()) expect(routeExists(new URL(u.url).pathname), u.url).toBe(true);
  });
});

import { unsplashSrcSet } from "@/data/styles";
describe("foto's", () => {
  it("maakt een srcset met kleinere maten voor telefoons", () => {
    const s = unsplashSrcSet("https://images.unsplash.com/photo-1?auto=format&fit=crop&w=1600&q=70")!;
    expect(s).toContain("w=480&q=70 480w");
    expect(s).toContain("w=320&q=70 320w");
    expect(s.split(", ")).toHaveLength(7);
    expect(unsplashSrcSet("/eigen.jpg")).toBeUndefined();
  });
});

import { affiliateUrl, hasAffiliate } from "@/lib/affiliate";
describe("bol partnerlinks", () => {
  it("zet de site-code van DeFeestplanners in bol-links", () => {
    const u = affiliateUrl("https://www.bol.com/nl/nl/s/?searchtext=ballonnen", "bol");
    expect(u.startsWith("https://partner.bol.com/click/click?p=2&t=url&s=1567929&f=TXL&url=https%3A%2F%2Fwww.bol.com")).toBe(true);
    expect(hasAffiliate("bol")).toBe(true);
    expect(affiliateUrl(u, "bol")).toBe(u);
    expect(affiliateUrl("https://www.amazon.nl/s?k=x", "amazon")).toBe("https://www.amazon.nl/s?k=x&tag=defeestplanne-21");
    expect(hasAffiliate("amazon")).toBe(true);
  });
});
