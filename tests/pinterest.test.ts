import { describe, expect, it } from "vitest";
import { allPins, pinCard, pinterestSaveUrl } from "@/lib/pin";

describe("Pinterest-pins", () => {
  it("elke pin heeft een titel, link en beschrijving", () => {
    const pins = allPins();
    expect(pins.length).toBeGreaterThan(50);
    for (const p of pins) {
      const c = pinCard(p.soort, p.slug);
      expect(c, `${p.soort}/${p.slug}`).not.toBeNull();
      expect(c!.title.length).toBeGreaterThan(3);
      expect(c!.path.startsWith("/")).toBe(true);
      expect(c!.description.length).toBeLessThanOrEqual(500);
    }
  });

  it("geen dubbele pin-adressen", () => {
    const keys = allPins().map((p) => `${p.soort}/${p.slug}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("bewaarlink wijst naar de pagina en het staande plaatje", () => {
    const c = pinCard("gids", "kinderfeestje-organiseren")!;
    const u = new URL(pinterestSaveUrl(c));
    expect(u.hostname).toBe("www.pinterest.com");
    expect(u.searchParams.get("url")).toMatch(/\/gidsen\/kinderfeestje-organiseren$/);
    expect(u.searchParams.get("media")).toMatch(/\/pin\/gids\/kinderfeestje-organiseren$/);
  });

  it("onbekende pin geeft null", () => {
    expect(pinCard("gids", "bestaat-niet")).toBeNull();
    expect(pinCard("iets", "x")).toBeNull();
  });
});
