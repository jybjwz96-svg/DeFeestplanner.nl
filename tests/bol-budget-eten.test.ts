import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { ARTICLES } from "@/data/articles";
import { pickBest } from "@/lib/bolCatalog";
import { budgetKeyForPath } from "@/lib/budgetSignal";
import { NO_WEBSHOP_ARTICLES, noWebshop } from "@/components/ProductLinks";

const item = (title: string, rating: number, price?: number) => ({ title, url: `https://www.bol.com/p/${encodeURIComponent(title)}`, rating, offer: price ? { price } : undefined });

describe("bol-toppers met budget", () => {
  const list = [item("Ballonnen goud", 4.8, 20), item("Ballonnen mix", 4.5, 5), item("Ballonnen luxe", 4.9, 40), item("Ballonnen basis", 4.2, 3), item("Ballonnen pastel", 3.8, 4), item("Ballonnen XL", 4.6, 30)];

  it("zonder budget: best beoordeeld eerst", () => {
    expect(pickBest(list, "ballonnen").map((p) => p.title)).toEqual(["Ballonnen goud", "Ballonnen mix", "Ballonnen luxe", "Ballonnen basis"]);
  });

  it("met budget: alleen de voordeligste goede producten, nooit de duurste", () => {
    const titles = pickBest(list, "ballonnen", 4, true).map((p) => p.title);
    expect(titles).toHaveLength(4);
    expect(titles).not.toContain("Ballonnen luxe");
    expect(titles).not.toContain("Ballonnen XL");
    expect(titles[0]).toBe("Ballonnen basis");
  });

  it("geeft geen prijzen terug", () => {
    expect(Object.keys(pickBest(list, "ballonnen", 4, true)[0])).not.toContain("price");
  });

  it("vindt het budget bij de juiste pagina", () => {
    expect(budgetKeyForPath("/feesten/verjaardagsfeest")).toBe("feest:verjaardagsfeest");
    expect(budgetKeyForPath("/planning/abc123")).toBe("planning:abc123");
    expect(budgetKeyForPath("/eigen-feest")).toBe("eigen-feest");
    expect(budgetKeyForPath("/gidsen")).toBeNull();
  });
});

describe("eten zonder webwinkels", () => {
  it("alle eet-artikelen bestaan in de catalogus", () => {
    const slugs = new Set(ARTICLES.map((a) => a.slug));
    for (const s of NO_WEBSHOP_ARTICLES) expect(slugs.has(s), s).toBe(true);
  });
  it("diner en hapjes wel, barbecue en snoep niet", () => {
    expect(noWebshop({ slug: "kerstdiner", category: "catering" })).toBe(true);
    expect(noWebshop({ slug: "hapjes", category: "catering" })).toBe(true);
    expect(noWebshop({ slug: "barbecue", category: "catering" })).toBe(false);
    expect(noWebshop({ slug: "snoep", category: "catering" })).toBe(false);
    expect(noWebshop({ category: "catering" }, true)).toBe(true);
    expect(noWebshop({ category: "decoratie" }, true)).toBe(false);
  });
});
