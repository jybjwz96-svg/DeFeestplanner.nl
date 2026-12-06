import { describe, expect, it } from "vitest";
import { parseProductLinkForm, providerForUrl } from "@/lib/productLinkForm";
import { affiliateUrl } from "@/lib/affiliate";

const form = (o: Record<string, string>) => ({ get: (k: string) => o[k] ?? null });
const known = new Set(["ballonnen-mix"]);

describe("productlinks via beheer", () => {
  it("herkent de aanbieder aan het adres", () => {
    expect(providerForUrl("https://www.bol.com/nl/nl/p/ballonnen/123/")).toBe("bol");
    expect(providerForUrl("https://www.amazon.nl/dp/B0TEST")).toBe("amazon");
    expect(providerForUrl("https://www.hema.nl/feest/ballonnen")).toBe("hema");
  });
  it("accepteert alleen https, een bestaand artikel en een geldige foto", () => {
    expect(parseProductLinkForm(form({ artikel: "ballonnen-mix", url: "http://bol.com/x" }), known)).toEqual({ ok: false, error: "url" });
    expect(parseProductLinkForm(form({ artikel: "bestaat-niet", url: "https://www.bol.com/x" }), known)).toEqual({ ok: false, error: "artikel" });
    expect(parseProductLinkForm(form({ artikel: "ballonnen-mix", url: "https://www.bol.com/x", afbeelding: "geen-link" }), known)).toEqual({ ok: false, error: "afbeelding" });
    const ok = parseProductLinkForm(form({ artikel: "ballonnen-mix", url: " https://www.bol.com/nl/nl/p/x/1/ ", label: "Gouden ballonnen" }), known);
    expect(ok).toEqual({ ok: true, value: { articleSlug: "ballonnen-mix", provider: "bol", label: "Gouden ballonnen", url: "https://www.bol.com/nl/nl/p/x/1/", imageUrl: null } });
  });
  it("een geplakte bol-link krijgt onze partnercode", () => {
    expect(affiliateUrl("https://www.bol.com/nl/nl/p/x/1/", "bol")).toContain("s=1567929");
    expect(affiliateUrl("https://www.amazon.nl/dp/B0TEST", "amazon")).toContain("tag=defeestplanne-21");
  });
});
