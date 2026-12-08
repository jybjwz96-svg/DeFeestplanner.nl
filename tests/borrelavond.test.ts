import { describe, expect, it } from "vitest";
import { PARTY_TYPES } from "@/data/partyTypes";
import { ARTICLES } from "@/data/articles";
import { STYLES } from "@/data/styles";
import { NAV_GROUPS } from "@/components/SiteHeader";

describe("borrelavond en kinderfeestje in de feestkeuze", () => {
  it("borrelavond is een feest met bestaande artikelen en stijlen", () => {
    const p = PARTY_TYPES.find((x) => x.slug === "borrelavond");
    expect(p).toBeTruthy();
    const slugs = new Set(ARTICLES.map((a) => a.slug));
    for (const it of p!.items) expect(slugs.has(it.article), it.article).toBe(true);
    for (const s of p!.styles) expect(STYLES.some((x) => x.id === s), s).toBe(true);
    expect(p!.items.length).toBeGreaterThanOrEqual(15);
  });
  it("het menu Feest plannen heeft een ingang voor het kinderfeestje", () => {
    const plannen = NAV_GROUPS.find((g) => g.id === "plannen")!;
    expect(plannen.items.some(([, href]) => href === "/feesten/kinderfeest")).toBe(true);
  });
});
