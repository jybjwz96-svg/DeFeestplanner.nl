import { describe, expect, it } from "vitest";
import { countPath, shopClick } from "@/components/Analytics";
import { startOfTodayNL } from "@/lib/goatcounter";
import { todayInNL } from "@/lib/today";

describe("bezoekers tellen", () => {
  it("telt geen beheer en nooit geheime codes uit links", () => {
    expect(countPath("/beheer")).toBeNull();
    expect(countPath("/feesten/kinderfeest")).toBe("/feesten/kinderfeest");
    expect(countPath("/planning/abc-123")).toBe("/planning/[link]");
    expect(countPath("/samen/TOKEN/print")).toBe("/samen/[link]/print");
    expect(countPath("/cadeaulijst/xyz")).toBe("/cadeaulijst/[link]");
    expect(countPath("/feest/GEHEIM")).toBe("/feest/[link]");
    expect(countPath("/fotomuur/GEHEIM")).toBe("/fotomuur/[link]");
    expect(countPath("/aanmelden/GEHEIM")).toBe("/aanmelden/[link]");
    expect(countPath("/vriend/GEHEIM")).toBe("/vriend/[link]");
    expect(countPath("/wenslijst")).toBe("/wenslijst");
  });
  it("rekent met de Nederlandse dag", () => {
    // 4 dec 23:30 UTC is in Nederland al 5 dec
    expect(todayInNL(new Date("2026-12-04T23:30:00Z")).getDate()).toBe(5);
    expect(startOfTodayNL(new Date("2026-12-04T16:30:00Z")).toISOString()).toBe("2026-12-03T23:00:00.000Z");
  });
});

describe("klikken naar winkels tellen", () => {
  it("herkent bol-zoeklinks, ook via de partnerlink", async () => {
    const { shopClick } = await import("@/components/Analytics");
    const bol = "https://partner.bol.com/click/click?p=2&t=url&s=1567929&f=TXL&url=" + encodeURIComponent("https://www.bol.com/nl/nl/s/?searchtext=gouden%20ballonnen") + "&name=DeFeestplanner";
    expect(shopClick(bol)).toEqual({ path: "klik-bol/gouden-ballonnen", title: "Bol: gouden ballonnen" });
    expect(shopClick("https://www.amazon.nl/s?k=slingers&tag=defeestplanne-21")?.title).toBe("Amazon: slingers");
    expect(shopClick("https://www.bol.com/nl/nl/p/feestpakket-goud/9300000123/")?.title).toBe("Bol: feestpakket goud");
    expect(shopClick("https://www.google.com/search?q=x")).toBeNull();
  });
  it("gebruikt de vaste naam van de knop en lekt nooit zoekwoorden van geheime pagina's", async () => {
    const { shopClick } = await import("@/components/Analytics");
    expect(shopClick("https://www.amazon.nl/s?k=Cadeau+voor+Sanne", "Ballonnen")?.title).toBe("Amazon: ballonnen");
    expect(shopClick("https://www.amazon.nl/s?k=Cadeau+voor+Sanne", undefined, true)?.title).toBe("Amazon: wenslijst of planning");
  });
  it("splitst pagina's en klikken voor de beheerpagina", async () => {
    const { splitHits } = await import("@/lib/goatcounter");
    const r = splitHits([{ path: "/", count: 5 }, { path: "klik-bol/ballonnen", title: "Bol: ballonnen", count: 2, event: true }]);
    expect(r.topPages).toHaveLength(1);
    expect(r.topClicks[0].title).toBe("Bol: ballonnen");
  });
});

describe("PartyPro via Awin", () => {
  it("telt klikken op een Awin-link naar PartyPro", async () => {
    const { shopClick } = await import("@/components/Analytics");
    const { awinUrl } = await import("@/lib/affiliate");
    expect(shopClick(awinUrl("https://www.partypro.nl/search?q=gouden%20ballonnen", 102231))?.title).toBe("PartyPro: gouden ballonnen");
  });
  it("toont PartyPro alleen bij versiering en ballonnen, met Awin-link", async () => {
    const { partyProFits, shopById, shopSearchUrl } = await import("@/lib/shops");
    expect(partyProFits("gouden ballonnen")).toBe(true);
    expect(partyProFits("slinger", "decoratie")).toBe(true);
    expect(partyProFits("iets", "decoratie")).toBe(true);
    expect(partyProFits("bitterballen", "catering")).toBe(false);
    expect(partyProFits("partytent")).toBe(false);
    expect(partyProFits("dino bordjes bekers")).toBe(true);
    expect(partyProFits("ballonnenboog kit")).toBe(true);
    expect(partyProFits("dino kostuum kind")).toBe(false);
    const url = shopSearchUrl(shopById("partypro")!, "ballonnen");
    expect(url).toContain("awinmid=102231");
    expect(url).toContain("awinaffid=3180085");
    expect(decodeURIComponent(url)).toContain("https://www.partypro.nl/search?q=ballonnen");
  });
});

describe("klikken per winkel", () => {
  it("telt ook andere winkels en Google-zoeklinks binnen een winkel", async () => {
    const { shopClick } = await import("@/components/Analytics");
    expect(shopClick("https://www.ah.nl/zoeken?query=chips")?.path).toBe("klik-ah/chips");
    expect(shopClick("https://www.google.com/search?q=" + encodeURIComponent("site:hema.nl ballonnen goud"))).toEqual({ path: "klik-hema/ballonnen-goud", title: "HEMA: ballonnen goud" });
    expect(shopClick("https://www.google.com/search?q=taart")).toBeNull();
    const awin = "https://www.awin1.com/cread.php?awinmid=102231&awinaffid=3180085&ued=" + encodeURIComponent("https://www.partypro.nl/search?q=slinger");
    expect(shopClick(awin)?.path).toBe("klik-partypro/slinger");
  });
  it("telt op per winkel voor vandaag, 7 en 30 dagen", async () => {
    const { sumPerShop, shopClickRows } = await import("@/lib/goatcounter");
    const m30 = sumPerShop([
      { path: "klik-bol/ballonnen", count: 5 },
      { path: "klik-bol/slingers", count: 3 },
      { path: "klik-amazon/confetti", count: 2 },
      { path: "klik-partypro/ballonboog", count: 9 },
      { path: "/feesten/kinderfeest", count: 100 },
      { path: "maak-planning/kerst", count: 4 },
    ]);
    const m7 = sumPerShop([{ path: "klik-bol/ballonnen", count: 2 }]);
    const rows = shopClickRows(new Map(), m7, m30);
    expect(rows.map((r) => [r.name, r.today, r.week, r.month])).toEqual([
      ["PartyPro", 0, 0, 9],
      ["Bol", 0, 2, 8],
      ["Amazon", 0, 0, 2],
    ]);
  });
});

describe("vrij zoeken (/zoeken)", () => {
  it("telt zoekknoppen naar bol en Amazon met partnercode als klik per winkel", async () => {
    const { freeSearchUrl } = await import("@/components/FreeSearch");
    const bol = freeSearchUrl("bol", "koptelefoon");
    const amazon = freeSearchUrl("amazon", "koptelefoon");
    expect(bol).toContain("partner.bol.com");
    expect(new URL(amazon).searchParams.get("tag")).toBe("defeestplanne-21");
    expect(new URL(amazon).searchParams.get("k")).toBe("koptelefoon");
    expect(shopClick(bol, "zoeken koptelefoon")?.path).toBe("klik-bol/zoeken-koptelefoon");
    expect(shopClick(amazon, "zoeken koptelefoon")?.path).toBe("klik-amazon/zoeken-koptelefoon");
  });
});

describe("Daisycon-partnerlinks", () => {
  it("Kwalitaria gaat via de Daisycon-link en telt als klik bij Kwalitaria", async () => {
    const { shopById, shopHomeUrl, shopSearchUrl, shopHasAffiliate, shopsForCategory } = await import("@/lib/shops");
    const { shopClick } = await import("@/components/Analytics");
    const k = shopById("kwalitaria")!;
    expect(shopHomeUrl(k)).toBe("https://lt45.net/c/?si=13309&li=1584618&wi=457989&ws=&dl=");
    expect(shopSearchUrl(k, "bitterballen")).toBe(shopHomeUrl(k));
    expect(shopHasAffiliate(k)).toBe(true);
    expect(shopsForCategory("catering").map((s) => s.id)).not.toContain("kwalitaria");
    expect(shopClick(shopHomeUrl(k), "bitterballen")?.path).toBe("klik-kwalitaria/bitterballen");
  });
});

describe("waar Kwalitaria past", () => {
  it("bij snelle hap en kinderfeest, niet bij chique feesten", async () => {
    const { kwalitariaFits } = await import("@/lib/shops");
    expect(kwalitariaFits({ slug: "bittergarnituur", partyType: "verjaardagsfeest" })).toBe(true);
    expect(kwalitariaFits({ slug: "traktaties", partyType: "kinderfeest" })).toBe(true);
    expect(kwalitariaFits({ query: "frikandellen", partyType: null })).toBe(true);
    expect(kwalitariaFits({ slug: "bittergarnituur", partyType: "bruiloft" })).toBe(false);
    expect(kwalitariaFits({ slug: "taart", query: "taart", partyType: "kinderfeest" })).toBe(false);
    expect(kwalitariaFits({ slug: "buffet", query: "buffet", partyType: "verjaardagsfeest" })).toBe(false);
  });
});

describe("VVV Cadeaukaarten", () => {
  it("gaat via Daisycon en telt als klik bij VVV", async () => {
    const { shopById, shopHomeUrl } = await import("@/lib/shops");
    const v = shopById("vvv")!;
    expect(shopHomeUrl(v)).toBe("https://fr135.net/c/?si=15261&li=1660848&wi=457989&ws=&dl=");
    expect(shopClick(shopHomeUrl(v), "wenslijst-cadeaukaart")?.path).toBe("klik-vvv/wenslijst-cadeaukaart");
  });
});
