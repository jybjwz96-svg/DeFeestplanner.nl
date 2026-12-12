import { describe, expect, it } from "vitest";
import { GUIDES } from "@/data/guides";
import { GUIDE_MORE, guideHero, guideParty } from "@/data/guideMore";
import { GAMES } from "@/data/games";
import { SNACKS } from "@/data/snacks";
import { GIFT_GUIDES, THEME_GUIDES } from "@/data/shopGuides";
import { PARTY_TYPES } from "@/data/partyTypes";

describe("uitgebreide gidsen", () => {
  it("elke gids heeft extra inhoud, een sfeerfoto en sfeerfoto's", () => {
    for (const g of GUIDES) {
      const m = GUIDE_MORE[g.slug];
      expect(m, g.slug).toBeTruthy();
      expect(guideHero(g), g.slug).toBeTruthy();
      expect(m.gallery?.length ?? 0, g.slug).toBeGreaterThanOrEqual(3);
      expect(m.facts?.length ?? 0, g.slug).toBe(4);
      expect(m.schedule?.length ?? 0, g.slug).toBeGreaterThanOrEqual(4);
      expect(m.faq?.length ?? 0, g.slug).toBeGreaterThanOrEqual(1);
    }
  });
  it("alle verwijzingen bestaan", () => {
    for (const [slug, m] of Object.entries(GUIDE_MORE)) {
      expect(GUIDES.some((g) => g.slug === slug), slug).toBe(true);
      for (const id of m.games ?? []) expect(GAMES.some((x) => x.id === id), `${slug}: ${id}`).toBe(true);
      for (const id of m.snacks ?? []) expect(SNACKS.some((x) => x.id === id), `${slug}: ${id}`).toBe(true);
      for (const id of m.gifts ?? []) expect(GIFT_GUIDES.some((x) => x.slug === id), `${slug}: ${id}`).toBe(true);
      for (const id of m.themes ?? []) expect(THEME_GUIDES.some((x) => x.slug === id), `${slug}: ${id}`).toBe(true);
      for (const p of [m.hero, ...(m.gallery ?? [])].filter(Boolean)) expect(p!.id, slug).toMatch(/^photo-\d+-[0-9a-f]+$/);
    }
  });
  it("het gekoppelde feest bestaat", () => {
    for (const g of GUIDES) {
      const p = guideParty(g);
      if (p) expect(PARTY_TYPES.some((x) => x.slug === p), g.slug).toBe(true);
    }
  });
  it("geen prijzen in de gidsen", () => {
    expect(JSON.stringify(GUIDE_MORE)).not.toMatch(/€|euro/i);
  });
});
