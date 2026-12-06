import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { ARTICLES } from "@/data/articles";
import { normalizeRating, pickBest } from "@/lib/bolCatalog";

describe("zoektermen voor webshops", () => {
  it("zijn kort en schoon (geen haakjes, slashes of plustekens)", () => {
    for (const a of ARTICLES.filter((x) => x.canBuy)) {
      expect(a.searchQuery, a.slug).not.toMatch(/[()/+×]/);
      expect(a.searchQuery.split(" ").length, a.slug).toBeLessThanOrEqual(5);
    }
  });
});

describe("beste bol-producten kiezen", () => {
  const item = (title: string, rating?: number) => ({ title, url: `https://www.bol.com/p/${encodeURIComponent(title)}`, rating, image: { url: "https://media.s-bol.com/x.jpg" } });

  it("zet beoordelingen om naar 0 tot 5", () => {
    expect(normalizeRating(45)).toBe(4.5);
    expect(normalizeRating(4.2)).toBe(4.2);
    expect(normalizeRating(0)).toBeNull();
    expect(normalizeRating(undefined)).toBeNull();
  });

  it("laat producten die niet over de zoekterm gaan weg en toont goed beoordeelde eerst", () => {
    const best = pickBest(
      [item("Pomp voor fietsbanden", 4.9), item("Ballonnen mix 30 stuks", 3.9), item("Ballon set goud", 4.6), item("Slechte ballonnen", 2.1), item("Ballonnen pastel")],
      "ballonnen",
    );
    expect(best.map((p) => p.title)).toEqual(["Ballon set goud", "Ballonnen mix 30 stuks", "Ballonnen pastel"]);
    expect(best[0].image).toBe("https://media.s-bol.com/x.jpg");
  });

  it("toont hooguit 4 producten", () => {
    const many = Array.from({ length: 10 }, (_, i) => item(`Ballonnen ${i}`, 4.5));
    expect(pickBest(many, "ballonnen")).toHaveLength(4);
  });
});
