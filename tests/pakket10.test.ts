import { describe, expect, it } from "vitest";
import { PARTY_TYPES } from "@/data/partyTypes";
import { ARTICLES } from "@/data/articles";
import { popularNow, seasonOf, seasonalOrder } from "@/lib/seasonal";
import { partyFaq, partyHeading } from "@/lib/partySeo";
import { recipeUrl } from "@/lib/recipes";
import { SNACKS, SNACK_KINDS } from "@/data/snacks";
import { COCKTAILS, DRINK_GROUPS } from "@/data/cocktails";
import { GUIDES } from "@/data/guides";
import { SITE_NAME } from "@/lib/site";

const dec = new Date(2026, 11, 6);
const jul = new Date(2026, 6, 10);

describe("seizoen", () => {
  it("zet in december kerst bovenaan en het zomerfeest onderaan", () => {
    const order = seasonalOrder(PARTY_TYPES, dec).map((p) => p.slug);
    expect(order.slice(0, 3)).toEqual(["kerstfeest", "oud-en-nieuw", "winterfeest"]);
    expect(order.indexOf("zomerfeest")).toBeGreaterThan(order.indexOf("bruiloft"));
    expect(seasonOf("sinterklaas", dec)).toBe("buiten"); // na 5 december
    expect(seasonOf("winterfeest", new Date(2027, 0, 10))).toBe("nu"); // over de jaarwisseling
    expect(order).toHaveLength(PARTY_TYPES.length);
  });
  it("zet in de zomer het zomerfeest bovenaan", () => {
    expect(seasonalOrder(PARTY_TYPES, jul)[0].slug).toBe("zomerfeest");
    expect(popularNow(PARTY_TYPES, jul).map((p) => p.slug)).not.toContain("kerstfeest");
    expect(popularNow(PARTY_TYPES, dec).map((p) => p.slug)).not.toContain("zomerfeest");
    expect(popularNow(PARTY_TYPES, dec)).toHaveLength(6);
  });
});

describe("feestpagina's voor Google", () => {
  it("heeft een kop met zoekwoord en vragen voor elk feest", () => {
    for (const p of PARTY_TYPES) {
      expect(partyHeading(p), p.slug).toMatch(/(organiseren|vieren)$/);
      const faq = partyFaq(p, ARTICLES);
      expect(faq.length, p.slug).toBeGreaterThanOrEqual(4);
      for (const f of faq) {
        expect(f.a).not.toMatch(/€|euro/i); // geen prijzen
        expect(f.q).not.toMatch(/een [A-Z]/); // "een Sinterklaas" klopt niet
      }
    }
    expect(partyHeading({ slug: "kinderfeest", name: "Kinderfeest" })).toBe("Kinderfeestje organiseren");
  });
  it("gebruikt overal de naam De Feestplanners", () => {
    expect(SITE_NAME).toBe("De Feestplanners");
  });
});

describe("hapjes, drankjes en gidsen", () => {
  it("heeft genoeg hapjes en drankjes, allemaal in een groep", () => {
    expect(SNACKS.length).toBeGreaterThanOrEqual(40);
    expect(COCKTAILS.length).toBeGreaterThanOrEqual(30);
    const kinds = new Set(SNACK_KINDS.map((k) => k.id));
    for (const s of SNACKS) expect(kinds.has(s.kind), s.id).toBe(true);
    const groups = new Set(DRINK_GROUPS.map((g) => g.id));
    for (const c of COCKTAILS) expect(groups.has(c.group), c.id).toBe(true);
    expect(new Set(SNACKS.map((s) => s.id)).size).toBe(SNACKS.length);
  });
  it("maakt een zoeklink naar recepten bij Allerhande", () => {
    expect(recipeUrl("Mini-quiches")).toBe("https://www.ah.nl/allerhande/recepten-zoeken?query=mini-quiches");
  });
  it("heeft 25 gidsen met unieke adressen, en uitgebreide populaire gidsen", () => {
    expect(GUIDES.length).toBe(25);
    expect(new Set(GUIDES.map((g) => g.slug)).size).toBe(GUIDES.length);
    for (const slug of ["kinderfeestje-organiseren", "feest-organiseren-checklist", "kinderfeestje-locatie-ideeen", "vrijgezellenfeest-ideeen"]) {
      const g = GUIDES.find((x) => x.slug === slug)!;
      const words = [g.intro, ...g.steps.map((s) => s.text), ...(g.extra ?? []).map((s) => s.text), ...g.faq.map((f) => f.a)].join(" ").split(/\s+/).length;
      expect(words, slug).toBeGreaterThan(300);
    }
  });
});

import { GAMES } from "@/data/games";
import { GAME_GEAR, SNACK_GEAR, glassGear, isGear } from "@/lib/gear";
import { PROVIDERS, affiliateUrl } from "@/lib/affiliate";

describe("meer partnerlinks", () => {
  it("koppelt spullen aan bestaande spelletjes en hapjes", () => {
    const games = new Set(GAMES.map((g) => g.id));
    for (const id of Object.keys(GAME_GEAR)) expect(games.has(id), id).toBe(true);
    const snacks = new Set(SNACKS.map((s) => s.id));
    for (const id of Object.keys(SNACK_GEAR)) expect(snacks.has(id), id).toBe(true);
    expect(Object.keys(GAME_GEAR).length).toBeGreaterThanOrEqual(15);
  });
  it("stuurt spullen naar bol/Amazon en boodschappen naar de supermarkt", () => {
    expect(isGear("sateprikkers")).toBe(true);
    expect(isGear("bladerdeeg")).toBe(false);
    for (const c of COCKTAILS) expect(glassGear(c.glass), c.id).not.toBeNull();
  });
  it("heeft onder elke gids een lijstje 'Dit heb je nodig'", () => {
    for (const g of GUIDES) expect(g.shop?.length ?? 0, g.slug).toBeGreaterThanOrEqual(3);
  });
  it("gebruikt de partnercodes", () => {
    const bol = affiliateUrl(PROVIDERS.find((p) => p.id === "bol")!.search("ballonnen"), "bol");
    const amazon = affiliateUrl(PROVIDERS.find((p) => p.id === "amazon")!.search("ballonnen"), "amazon");
    expect(bol).toContain("partner.bol.com");
    expect(amazon).toContain("tag=defeestplanne-21");
  });
});

import { GIFT_GUIDES, THEME_GUIDES, SHOP_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { SEASON_SHOPS, seasonShopFor } from "@/data/seasonShop";

describe("cadeau- en themapagina's en seizoenswinkeltje", () => {
  it("heeft 22 cadeaugidsen en 25 thema's met genoeg ideeën", () => {
    expect(GIFT_GUIDES).toHaveLength(22);
    expect(THEME_GUIDES).toHaveLength(25);
    expect(SHOP_GUIDES.filter((g) => g.kind === "feestdag")).toHaveLength(4);
    for (const t of THEME_GUIDES) {
      expect(t.sections.length, t.slug).toBeGreaterThanOrEqual(4);
      for (const s of t.sections) expect(s.emoji, `${t.slug} ${s.title}`).toBeTruthy();
    }
    for (const g of SHOP_GUIDES) expect(g.group, g.slug).toBeTruthy();
    expect(new Set(SHOP_GUIDES.map(shopGuidePath)).size).toBe(SHOP_GUIDES.length);
    for (const g of SHOP_GUIDES) {
      const ideas = g.sections.flatMap((s) => s.ideas);
      expect(ideas.length, g.slug).toBeGreaterThanOrEqual(9);
      expect(g.description.length, g.slug).toBeLessThanOrEqual(170);
      for (const x of ideas) expect(`${x.name} ${x.why}`).not.toMatch(/€|euro/i);
    }
  });
  it("elk cadeau-linkje op een feestpagina bestaat", async () => {
    const src = (await import("node:fs")).readFileSync("src/app/feesten/[slug]/page.tsx", "utf8");
    const block = src.slice(src.indexOf("const GIFTS_FOR"), src.indexOf("};", src.indexOf("const GIFTS_FOR")));
    const slugs = [...block.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
    expect(slugs.length).toBeGreaterThan(15);
    for (const s of slugs) expect(GIFT_GUIDES.some((g) => g.slug === s), s).toBe(true);
  });
  it("heeft voor elke dag van het jaar een seizoenswinkeltje", () => {
    for (let d = new Date(2027, 0, 1); d.getFullYear() === 2027; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      expect(seasonShopFor(d)).toBeDefined();
    }
    expect(seasonShopFor(new Date(2026, 11, 6)).id).toBe("kerst");
    expect(seasonShopFor(new Date(2026, 6, 1)).id).toBe("zomer");
    for (const s of SEASON_SHOPS) expect(s.items).toHaveLength(4);
  });
});

import { SHOP_GUIDE_PHOTOS } from "@/data/shopGuidePhotos";
describe("foto's bij cadeau- en themapagina's", () => {
  it("elke pagina heeft een foto met omschrijving, en geen foto is dubbel", () => {
    for (const g of SHOP_GUIDES) expect(SHOP_GUIDE_PHOTOS[g.slug]?.alt, g.slug).toBeTruthy();
    const ids = Object.values(SHOP_GUIDE_PHOTOS).map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

import { COSTUME_THEMES } from "@/data/costumes";
describe("verkleedideeën", () => {
  it("elke outfit heeft een foto met omschrijving", () => {
    for (const t of COSTUME_THEMES) for (const o of t.outfits) expect(o.photo?.alt, `${t.id} ${o.name}`).toBeTruthy();
  });
});

import { STYLES } from "@/data/styles";
import { STYLE_EXTRAS } from "@/data/styleExtras";
describe("stijlpagina's op inspiratie", () => {
  it("elke stijl heeft hapjes, drankjes en tips die bestaan", () => {
    for (const s of STYLES) {
      const x = STYLE_EXTRAS[s.id];
      expect(x, s.id).toBeDefined();
      expect(x.snacks.length).toBeGreaterThanOrEqual(3);
      for (const id of x.snacks) expect(SNACKS.some((n) => n.id === id), id).toBe(true);
      for (const id of x.drinks) expect(COCKTAILS.some((c) => c.id === id), id).toBe(true);
      if (x.costume) expect(COSTUME_THEMES.some((c) => c.id === x.costume), x.costume).toBe(true);
    }
  });
});
