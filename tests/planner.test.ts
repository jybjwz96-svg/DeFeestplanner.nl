import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/data/articles";
import { CATEGORIES } from "@/data/categories";
import { PARTY_TYPES } from "@/data/partyTypes";
import { THEME_RULES, BASE_ARTICLES } from "@/data/themes";
import { analyzeText } from "@/lib/planner/analyze";
import { generateProposal, sumLines } from "@/lib/planner/generate";
import { buildTimeline, generateTasks, milestoneFor } from "@/lib/planner/tasks";
import { computeQty } from "@/lib/planner/quantity";
import { findDuplicates, missingSuggestions, shoppingList } from "@/lib/planner/insights";
import type { PlanInput } from "@/lib/types";

const zomer = PARTY_TYPES.find((p) => p.slug === "zomerfeest")!;
const base: PlanInput = {
  partyType: "zomerfeest",
  name: "Zomerfeest",
  description: "",
  date: "2027-07-10",
  guests: 50,
  location: "buiten",
  budget: 1000,
  style: "",
  sourcing: "mix",
  wishes: "",
};

describe("catalogusdata", () => {
  it("heeft minstens tien feesttypes en verwijst alleen naar bestaande artikelen", () => {
    expect(PARTY_TYPES.length).toBeGreaterThanOrEqual(10);
    const slugs = new Set(ARTICLES.map((a) => a.slug));
    for (const p of PARTY_TYPES) for (const i of p.items) expect(slugs.has(i.article), `${p.slug} → ${i.article}`).toBe(true);
    for (const t of THEME_RULES) for (const a of t.articles) expect(slugs.has(a.slug), `${t.id} → ${a.slug}`).toBe(true);
    for (const a of BASE_ARTICLES) expect(slugs.has(a.slug)).toBe(true);
  });

  it("artikelen hebben een geldige categorie, unieke slug en minstens één prijs", () => {
    const cats = new Set(CATEGORIES.map((c) => c.slug));
    expect(new Set(ARTICLES.map((a) => a.slug)).size).toBe(ARTICLES.length);
    for (const a of ARTICLES) {
      expect(cats.has(a.category), a.slug).toBe(true);
      expect(a.buyPrice !== null || a.rentPrice !== null, a.slug).toBe(true);
      // Geen verzonnen leveranciers: zonder verificatie geen leverancier of link
      if (a.priceStatus === "indicatief") expect(a.supplierUrl).toBeNull();
    }
  });
});

describe("hoeveelheden", () => {
  it("rekent per gast en respecteert min/max/afronding", () => {
    expect(computeQty({ base: 0, perGuest: 0.125, min: 1 }, 50)).toBe(7);
    expect(computeQty({ base: 0, perGuest: 0.125, min: 1 }, 2)).toBe(1);
    expect(computeQty({ base: 2, perGuest: 0.05, max: 4 }, 200)).toBe(4);
    expect(computeQty({ base: 0, perGuest: 1, roundTo: 6 }, 50)).toBe(54);
  });
});

describe("voorstel zomerfeest (50 personen, tuin, € 1.000)", () => {
  const p = generateProposal(base, zomer, ARTICLES);

  it("bevat BBQ, vlees + vega samen voor alle gasten en een grote tent voor 50 gasten (zonder budgetlimiet)", () => {
    const vrij = generateProposal({ ...base, budget: 0 }, zomer, ARTICLES);
    const by = (s: string) => vrij.lines.find((l) => l.articleSlug === s);
    expect(by("bbq-vlees")!.qty + by("bbq-vega")!.qty).toBe(50);
    expect(by("barbecue")?.qty).toBe(2);
    expect(by("partytent-6x12")).toBeDefined();
    expect(by("partytent-3x6")).toBeUndefined();
    expect(by("geluidsset")).toBeDefined();
  });

  it("past het voorstel in het budget door aanbevolen/optionele artikelen weg te laten", () => {
    const ess = generateProposal({ ...base, budget: 0 }, zomer, ARTICLES).lines.filter((l) => l.priority === "essentieel");
    const budget = Math.ceil(sumLines(ess)) + 150;
    const r = generateProposal({ ...base, budget }, zomer, ARTICLES);
    expect(r.total).toBeLessThanOrEqual(budget);
    expect(ess.every((e) => r.lines.some((l) => l.articleSlug === e.articleSlug))).toBe(true);
    expect(r.skipped.length).toBeGreaterThan(0);
  });

  it("berekent een totaal en verdeling per categorie", () => {
    expect(p.total).toBe(sumLines(p.lines));
    expect(p.byCategory.reduce((s, c) => s + c.total, 0)).toBeCloseTo(p.total, 2);
  });

  it("toont een upgrade-alternatief in plaats van dubbele BBQ-pakketten", () => {
    const vrij = generateProposal({ ...base, budget: 0 }, zomer, ARTICLES);
    expect(vrij.lines.find((l) => l.articleSlug === "bbq-catering")).toBeUndefined();
    expect(vrij.suggestions.some((s) => s.articleSlug === "bbq-catering")).toBe(true);
    // boven budget geen dure upgrade-ideeën
    expect(p.suggestions.some((s) => s.articleSlug === "bbq-catering")).toBe(false);
  });

  it("houdt vlees en vega samen kloppend, ook als vega door het budget wegvalt", () => {
    const vleesQty = p.lines.find((l) => l.articleSlug === "bbq-vlees")!.qty;
    const vegaQty = p.lines.find((l) => l.articleSlug === "bbq-vega")?.qty ?? 0;
    expect(vleesQty + vegaQty).toBe(50);
  });

  it("rekent kinderartikelen uit wensen voor een deel van de gasten", () => {
    const k = generateProposal({ ...base, budget: 0, wishes: "ook iets voor de kinderen" }, zomer, ARTICLES);
    expect(k.lines.find((l) => l.articleSlug === "snoep")?.qty).toBe(13);
  });

  it("geeft budgetadvies bij overschrijding", () => {
    const krap = generateProposal({ ...base, budget: 500 }, zomer, ARTICLES);
    expect(krap.suggestions.some((s) => s.kind === "budget")).toBe(true);
    expect(krap.suggestions.some((s) => s.kind === "alternatief" && (s.saving ?? 0) > 0)).toBe(true);
    expect(krap.lines.every((l) => l.priority !== "optioneel")).toBe(true);
  });

  it("maakt een checklist met huur-taken als er gehuurd wordt", () => {
    expect(p.tasks.some((t) => t.title.startsWith("Huurartikelen reserveren"))).toBe(true);
    expect(p.tasks.some((t) => t.title.includes("BBQ"))).toBe(true);
  });

  it("kiest altijd kopen bij sourcing 'kopen' als dat kan", () => {
    const k = generateProposal({ ...base, sourcing: "kopen" }, zomer, ARTICLES);
    expect(k.lines.find((l) => l.articleSlug === "barbecue")?.acquisition).toBe("kopen");
    const h = generateProposal({ ...base, sourcing: "huren" }, zomer, ARTICLES);
    expect(h.lines.find((l) => l.articleSlug === "barbecue")?.acquisition).toBe("huren");
  });

  it("voegt artikelen toe op basis van wensen", () => {
    const w = generateProposal({ ...base, budget: 0, wishes: "We willen graag karaoke en veel vegetarisch eten" }, zomer, ARTICLES);
    expect(w.lines.some((l) => l.articleSlug === "karaoke")).toBe(true);
  });

  it("voegt terrasverwarmers toe bij een buitenfeest in de winter", () => {
    const w = generateProposal({ ...base, budget: 0, date: "2027-12-05", partyType: "verjaardagsfeest", location: "beide" }, PARTY_TYPES[1], ARTICLES);
    expect(w.lines.some((l) => l.articleSlug === "terrasverwarmer")).toBe(true);
  });
});

describe("tekstanalyse eigen feest", () => {
  it("begrijpt een Hollandse avond voor 35 personen in een partytent", () => {
    const a = analyzeText("Ik wil een gezellige Hollandse avond organiseren voor 35 personen in een partytent.");
    expect(a.guests).toBe(35);
    expect(a.location).toBe("buiten");
    expect(a.themes.map((t) => t.id)).toEqual(expect.arrayContaining(["hollands", "tent"]));
    const slugs = a.articles.map((x) => x.slug);
    expect(slugs).toEqual(expect.arrayContaining(["bittergarnituur", "sjoelbak", "partytent-3x6", "vuilniszakken"]));
    expect(a.suggestedName).toBe("Hollandse avond");
  });

  it("herkent budget en kinderfeest", () => {
    const a = analyzeText("Kinderfeest voor 12 kinderen thuis, budget €250");
    expect(a.guests).toBe(12);
    expect(a.budget).toBe(250);
    expect(a.baseParty).toBe("kinderfeest");
    expect(a.location).toBe("binnen");
  });
});

describe("tijdlijn", () => {
  it("verdeelt taken over mijlpalen rond de feestdatum", () => {
    expect(milestoneFor(-56).id).toBe("w8");
    expect(milestoneFor(-28).id).toBe("w4");
    expect(milestoneFor(-1).id).toBe("d1");
    expect(milestoneFor(3).id).toBe("na");
    const tl = buildTimeline("2027-07-10", [
      { id: 1, title: "A", offsetDays: -56, done: false },
      { id: 2, title: "B", offsetDays: -1, done: false },
    ], "2027-06-15");
    expect(tl[0].date).toBe("2027-05-15");
    expect(tl[0].tasks[0].overdue).toBe(true);
    expect(tl[0].status).toBe("verleden");
    expect(tl[1].status).toBe("nu");
    expect(tl[4].tasks[0].due).toBe("2027-07-09");
  });

  it("past zich aan een andere datum aan zonder taken te verliezen", () => {
    const tasks = generateTasks(base, zomer, [{ articleSlug: "barbecue", acquisition: "huren" }]);
    const a = buildTimeline("2027-07-10", tasks.map((t, i) => ({ ...t, id: i, done: false })), "2027-01-01");
    const b = buildTimeline("2027-08-21", tasks.map((t, i) => ({ ...t, id: i, done: false })), "2027-01-01");
    expect(a.flatMap((e) => e.tasks).length).toBe(b.flatMap((e) => e.tasks).length);
    expect(b[5].date).toBe("2027-08-21");
  });
});

describe("slimme hulpfuncties", () => {
  it("herkent dubbele artikelen", () => {
    const d = findDuplicates([
      { articleSlug: "taart", name: "Taart" },
      { articleSlug: null, name: "Ballonnen" },
      { articleSlug: "taart", name: "Taart (ca. 12 punten)" },
      { articleSlug: null, name: "ballonnen" },
      { articleSlug: null, name: "Servetten" },
    ]);
    expect(d.length).toBe(2);
  });

  it("stelt ontbrekende essentiële artikelen voor", () => {
    const s = missingSuggestions(base, [{ articleSlug: "barbecue", name: "Barbecue" }], zomer, ARTICLES);
    expect(s.some((x) => x.articleSlug === "brandblusser")).toBe(true);
    expect(s.some((x) => x.articleSlug === "vuilniszakken")).toBe(true);
    expect(s.some((x) => x.articleSlug === "barbecue")).toBe(false);
  });

  it("maakt een boodschappenlijst van niet-afgevinkte artikelen", () => {
    const p = generateProposal(base, zomer, ARTICLES);
    const items = p.lines.map((l, i) => ({ ...l, checked: i === 0 }));
    const list = shoppingList(items);
    const count = [...list.kopen, ...list.huren, ...list.regelen].reduce((s, g) => s + g.items.length, 0);
    expect(count).toBe(items.length - 1);
  });
});
