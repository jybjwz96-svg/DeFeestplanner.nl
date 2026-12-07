import { describe, expect, it } from "vitest";
import { partnerOwnLink, BOL_SITE_ID, AMAZON_PARTNER_TAG } from "@/lib/affiliate";
import { madePath } from "@/lib/track";
import { splitHits } from "@/lib/goatcounter";
import { ARTICLES } from "@/data/articles";
import { SERVICE_ARTICLES, NO_WEBSHOP_ARTICLES } from "@/components/ProductLinks";
import { FEATURED_ARTICLES } from "@/components/BolTopPicks";

describe("partnercode op zelf geplakte wenslijst-links", () => {
  it("zet een gewone bol-link om naar onze partnerlink", () => {
    const r = partnerOwnLink("https://www.bol.com/nl/nl/p/lego-set/9300000123/");
    expect(r.partner).toBe(true);
    expect(r.url).toContain("partner.bol.com");
    expect(r.url).toContain(`s=${BOL_SITE_ID}`);
    expect(decodeURIComponent(r.url)).toContain("https://www.bol.com/nl/nl/p/lego-set/9300000123/");
  });
  it("zet onze tag op een gewone amazon.nl-link", () => {
    const r = partnerOwnLink("https://www.amazon.nl/dp/B0ABC12345");
    expect(r.partner).toBe(true);
    expect(new URL(r.url).searchParams.get("tag")).toBe(AMAZON_PARTNER_TAG);
  });
  it("vervangt nooit de partnercode van een ander", () => {
    expect(partnerOwnLink("https://www.amazon.nl/dp/B0ABC12345?tag=iemand-21")).toEqual({ url: "https://www.amazon.nl/dp/B0ABC12345?tag=iemand-21", partner: false });
    const bolPartner = "https://partner.bol.com/click/click?p=2&t=url&s=999&url=https%3A%2F%2Fwww.bol.com%2F";
    expect(partnerOwnLink(bolPartner)).toEqual({ url: bolPartner, partner: false });
  });
  it("laat andere winkels en buitenlandse Amazon-sites ongemoeid", () => {
    expect(partnerOwnLink("https://www.hema.nl/feest").partner).toBe(false);
    expect(partnerOwnLink("https://www.amazon.de/dp/B0ABC12345").partner).toBe(false);
    expect(partnerOwnLink("geen link").partner).toBe(false);
  });
});

describe("tellen wat bezoekers maken", () => {
  it("maakt een net pad zonder persoonlijke gegevens", () => {
    expect(madePath("planning", "verjaardagsfeest")).toBe("maak-planning/verjaardagsfeest");
    expect(madePath("wenslijst")).toBe("maak-wenslijst");
    expect(madePath("uitnodiging", "Oud & Nieuw!")).toBe("maak-uitnodiging/oud-nieuw");
  });
  it("telt gemaakte dingen apart van pagina's en winkelklikken", () => {
    const r = splitHits([
      { path: "/", count: 5 },
      { path: "klik-bol/ballonnen", title: "Bol: ballonnen", count: 2, event: true },
      { path: "maak-planning/verjaardagsfeest", title: "Planning gemaakt", count: 3, event: true },
      { path: "maak-planning/kerstfeest", title: "Planning gemaakt", count: 1, event: true },
      { path: "maak-wenslijst", title: "Wenslijst gemaakt", count: 2, event: true },
    ]);
    expect(r.topPages.map((p) => p.path)).toEqual(["/"]);
    expect(r.topClicks.map((p) => p.path)).toEqual(["klik-bol/ballonnen"]);
    expect(r.made).toEqual([
      { kind: "planning", title: "Planning gemaakt", count: 4 },
      { kind: "wenslijst", title: "Wenslijst gemaakt", count: 2 },
    ]);
  });
});

describe("zoekwoorden naar de winkel", () => {
  const bySlug = new Map(ARTICLES.map((a) => [a.slug, a]));
  it("gebruikt passende zoekwoorden", () => {
    expect(bySlug.get("cadeautafel")?.searchQuery).toBe("kaartenbox");
    expect(bySlug.get("bubbels")?.searchQuery).toBe("prosecco");
    expect(NO_WEBSHOP_ARTICLES.has("warme-dranken")).toBe(true);
  });
  it("stuurt diensten niet naar een webwinkel", () => {
    for (const slug of Object.keys(SERVICE_ARTICLES)) expect(bySlug.has(slug)).toBe(true);
    expect(SERVICE_ARTICLES.dj.search).toBeTruthy();
  });
  it("uitgelichte producten bestaan en zijn te koop", () => {
    for (const slug of FEATURED_ARTICLES) {
      const a = bySlug.get(slug);
      expect(a, slug).toBeTruthy();
      expect(a?.canBuy, slug).toBe(true);
      expect(NO_WEBSHOP_ARTICLES.has(slug), slug).toBe(false);
    }
  });
});
