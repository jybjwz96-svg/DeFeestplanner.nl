import { describe, expect, it } from "vitest";
import { SHOP_GUIDES, THEME_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { NEW_KIDS_THEMES } from "@/data/kidsThemesNew";
import { KIDS_COSTUMES } from "@/data/kidsCostumes";
import { AGE_BANDS, KIDS_THEME_META, fitsAge } from "@/data/kidsThemeMeta";
import { KIDS_AGES } from "@/data/kidsAges";
import { KIDS_GROUPS, POPULAR_KIDS_THEMES, finderThemes } from "@/data/kidsFinder";
import { STYLES } from "@/data/styles";
import { CATEGORIES } from "@/data/categories";
import { buildThemePacks } from "@/lib/themePacks";
import { analyzeText } from "@/lib/planner/analyze";
import sitemap from "@/app/sitemap";

const themeSlugs = new Set(THEME_GUIDES.map((g) => g.slug));
const costumeSlugs = new Set(KIDS_COSTUMES.map((g) => g.slug));

describe("kinderfeest-thema's (uitbreiding 8 dec)", () => {
  it("heeft 24 nieuwe thema's naast de 25 bestaande, met unieke titels en beschrijvingen", () => {
    expect(NEW_KIDS_THEMES).toHaveLength(24);
    expect(THEME_GUIDES).toHaveLength(49);
    expect(new Set(SHOP_GUIDES.map((g) => g.title)).size).toBe(SHOP_GUIDES.length);
    expect(new Set(SHOP_GUIDES.map((g) => g.description)).size).toBe(SHOP_GUIDES.length);
    for (const g of NEW_KIDS_THEMES) {
      expect(g.faq.length, g.slug).toBeGreaterThanOrEqual(3);
      expect(g.tips?.length ?? 0, g.slug).toBeGreaterThanOrEqual(3);
      expect(g.description.length, g.slug).toBeLessThanOrEqual(170);
      expect(KIDS_GROUPS, g.slug).toContain(g.group);
    }
  });

  it("elk thema heeft 4 dingen om zelf te doen, met materiaal om te zoeken", () => {
    for (const g of THEME_GUIDES) {
      expect(g.activities?.length ?? 0, g.slug).toBe(4);
      for (const x of g.activities ?? []) expect(x.search.trim().length, g.slug).toBeGreaterThan(2);
    }
  });

  it("elk thema heeft leeftijd, soort, taart, minstens 3 vragen en kloppende verwijzingen", () => {
    for (const g of THEME_GUIDES) {
      const m = KIDS_THEME_META[g.slug];
      expect(m, g.slug).toBeTruthy();
      expect(m.age[0], g.slug).toBeGreaterThanOrEqual(2);
      expect(m.age[1], g.slug).toBeLessThanOrEqual(12);
      expect(m.age[0], g.slug).toBeLessThanOrEqual(m.age[1]);
      expect(m.tags.length, g.slug).toBeGreaterThan(0);
      expect(g.faq.length + (m.faq?.length ?? 0), g.slug).toBeGreaterThanOrEqual(3);
      expect(STYLES.some((s) => s.id === m.invite), `${g.slug} stijl ${m.invite}`).toBe(true);
      for (const r of m.related) {
        expect(themeSlugs.has(r), `${g.slug} -> ${r}`).toBe(true);
        expect(r).not.toBe(g.slug);
      }
      if (m.costumeKids) expect(costumeSlugs.has(m.costumeKids), `${g.slug} -> ${m.costumeKids}`).toBe(true);
    }
    // Geen losse gegevens voor thema's die niet bestaan
    for (const s of Object.keys(KIDS_THEME_META)) expect(themeSlugs.has(s), s).toBe(true);
    for (const s of POPULAR_KIDS_THEMES) expect(themeSlugs.has(s), s).toBe(true);
  });

  it("merkthema's hebben een melding dat we geen officiële partner zijn", () => {
    const brands = ["minecraft", "pokemon", "k-pop", "paw-patrol", "super-mario", "roblox", "harry-potter", "bluey", "fortnite", "sonic", "brawl-stars", "lego", "encanto", "minions", "wednesday", "dc-superhelden", "survival", "frozen", "cars", "toy-story", "mickey", "stitch", "leeuwenkoning", "spiderman"];
    for (const g of THEME_GUIDES.filter((x) => brands.some((b) => x.slug.startsWith(b)))) {
      expect(g.note, g.slug).toMatch(/geen officiële partner/);
    }
  });

  it("de filter krijgt alle thema's mee", () => {
    const f = finderThemes();
    expect(f).toHaveLength(49);
    expect(f.every((t) => t.photo && t.href.startsWith("/kinderfeest-thema/"))).toBe(true);
  });
});

describe("verkleden voor kinderen", () => {
  it("heeft 10 pagina's onder /verkleden met passende feestjes", () => {
    expect(KIDS_COSTUMES).toHaveLength(10);
    for (const g of KIDS_COSTUMES) {
      expect(shopGuidePath(g)).toBe(`/verkleden/${g.slug}`);
      expect(g.faq.length, g.slug).toBeGreaterThanOrEqual(3);
      expect(g.themes?.length ?? 0, g.slug).toBeGreaterThanOrEqual(3);
      for (const t of g.themes ?? []) expect(themeSlugs.has(t), `${g.slug} -> ${t}`).toBe(true);
    }
  });
  it("elke verkleedpagina wordt vanaf minstens één thema gelinkt", () => {
    const linked = new Set(Object.values(KIDS_THEME_META).map((m) => m.costumeKids));
    for (const g of KIDS_COSTUMES) expect(linked.has(g.slug), g.slug).toBe(true);
  });
});

describe("kinderfeestjes per leeftijd", () => {
  it("heeft een pagina per leeftijdsgroep met genoeg passende thema's", () => {
    expect(KIDS_AGES.map((a) => a.slug)).toEqual(AGE_BANDS.map((b) => b.slug));
    for (const a of KIDS_AGES) {
      const fit = Object.values(KIDS_THEME_META).filter((m) => fitsAge(m, a));
      expect(fit.length, a.slug).toBeGreaterThanOrEqual(8);
      expect(a.program.length, a.slug).toBeGreaterThanOrEqual(4);
      expect(a.faq.length, a.slug).toBeGreaterThanOrEqual(3);
      expect(a.description.length, a.slug).toBeLessThanOrEqual(170);
      expect(a.photo.id, a.slug).toMatch(/^photo-\d+-[0-9a-f]+$/);
    }
  });
});

describe("thema naar de checklist", () => {
  it("elk thema heeft 3 tot 5 spullen met een bestaande categorie", () => {
    const packs = buildThemePacks();
    const cats = new Set(CATEGORIES.map((c) => c.slug));
    for (const g of THEME_GUIDES) {
      const p = packs[g.slug];
      expect(p.items.length, g.slug).toBeGreaterThanOrEqual(3);
      expect(p.items.length, g.slug).toBeLessThanOrEqual(5);
      for (const it of p.items) expect(cats.has(it.category), `${g.slug} ${it.category}`).toBe(true);
    }
  });
  it("de feestassistent herkent de nieuwe thema's", () => {
    const r = analyzeText("minecraft feestje voor 8 kinderen");
    expect(r.themes.some((t) => t.id === "kinderthema")).toBe(true);
  });
});

describe("sitemap", () => {
  it("bevat de startpagina, de leeftijdspagina's en de verkleedpagina's", () => {
    const urls = new Set(sitemap().map((u) => new URL(u.url).pathname));
    expect(urls.has("/kinderfeestjes")).toBe(true);
    for (const a of KIDS_AGES) expect(urls.has(`/kinderfeestjes/${a.slug}`)).toBe(true);
    for (const g of KIDS_COSTUMES) expect(urls.has(`/verkleden/${g.slug}`)).toBe(true);
    for (const g of NEW_KIDS_THEMES) expect(urls.has(`/kinderfeest-thema/${g.slug}`)).toBe(true);
  });
});
