import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ARTICLES } from "@/data/articles";
import { CATEGORIES } from "@/data/categories";
import { PARTY_TYPES } from "@/data/partyTypes";
import { STYLES } from "@/data/styles";
import { THEME_RULES, BASE_ARTICLES, ITEM_KEYWORDS } from "@/data/themes";
import { analyzeText } from "@/lib/planner/analyze";
import { applyAcquirePref, defaultStatus, explainFor, generateProposal, recalcLines } from "@/lib/planner/generate";
import { buildTimeline, generateTasks, milestoneFor } from "@/lib/planner/tasks";
import { computeQty, explainQty } from "@/lib/planner/quantity";
import { findDuplicates, missingSuggestions, planStats, shoppingList } from "@/lib/planner/insights";
import { affiliateUrl } from "@/lib/affiliate";
import type { PlanInput } from "@/lib/types";

const zomer = PARTY_TYPES.find((p) => p.slug === "zomerfeest")!;
const base: PlanInput = {
  partyType: "zomerfeest",
  name: "Zomerfeest",
  description: "",
  date: "2027-07-10",
  guests: 50,
  location: "buiten",
  areaM2: null,
  style: "",
  wishes: "",
};

describe("catalogusdata", () => {
  it("heeft 21 feesttypes met foto of illustratie en verwijst alleen naar bestaande artikelen en stijlen", () => {
    expect(PARTY_TYPES.length).toBe(22);
    expect(new Set(PARTY_TYPES.map((p) => p.slug)).size).toBe(PARTY_TYPES.length);
    const slugs = new Set(ARTICLES.map((a) => a.slug));
    const styleIds = new Set(STYLES.map((s) => s.id));
    for (const p of PARTY_TYPES) {
      if (p.imageUrl !== null) expect(p.imageUrl, p.slug).toMatch(/^https:\/\/images\.unsplash\.com\//);
      expect(p.theme.accent, p.slug).toMatch(/^#[0-9A-Fa-f]{6}$/);
      for (const i of p.items) expect(slugs.has(i.article), `${p.slug} → ${i.article}`).toBe(true);
      for (const s of p.styles) expect(styleIds.has(s), `${p.slug} → stijl ${s}`).toBe(true);
    }
    const partySlugs = new Set(PARTY_TYPES.map((p) => p.slug));
    for (const t of THEME_RULES) if (t.baseParty) expect(partySlugs.has(t.baseParty), `${t.id} → ${t.baseParty}`).toBe(true);
    for (const t of THEME_RULES) for (const a of t.articles) expect(slugs.has(a.slug), `${t.id} → ${a.slug}`).toBe(true);
    for (const s of STYLES) for (const a of s.articles) expect(slugs.has(a), `stijl ${s.id} → ${a}`).toBe(true);
    for (const a of BASE_ARTICLES) expect(slugs.has(a.slug)).toBe(true);
  });

  it("artikelen hebben een geldige categorie, unieke slug, zoekterm en zijn te koop of te huur", () => {
    const cats = new Set(CATEGORIES.map((c) => c.slug));
    expect(new Set(ARTICLES.map((a) => a.slug)).size).toBe(ARTICLES.length);
    for (const a of ARTICLES) {
      expect(cats.has(a.category), a.slug).toBe(true);
      expect(a.canBuy || a.canRent, a.slug).toBe(true);
      expect(a.searchQuery.length, a.slug).toBeGreaterThanOrEqual(2);
    }
  });

  it("toont nergens prijzen: geen euro-tekens of prijsvelden in data en UI-code", () => {
    const files: string[] = [];
    const walk = (d: string) => {
      for (const f of fs.readdirSync(d)) {
        const p = path.join(d, f);
        if (fs.statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|tsx)$/.test(f)) files.push(p);
      }
    };
    walk("src");
    for (const f of files) {
      const s = fs.readFileSync(f, "utf8");
      expect(s.includes("€"), `€ in ${f}`).toBe(false);
      expect(/\b(unitPrice|buyPrice|rentPrice|budgetPerGuest|actualCost)\b/.test(s), `prijsveld in ${f}`).toBe(false);
    }
  });
});

describe("rekenregels", () => {
  it("vast aantal, per gast, per groep, min/max en afronding op verpakkingen", () => {
    expect(computeQty({ base: 2, perGuest: 0 }, 80)).toBe(2);
    expect(computeQty({ base: 0, perGuest: 1 }, 40)).toBe(40);
    expect(computeQty({ base: 0, perGuest: 0.125, min: 1 }, 50)).toBe(7);
    expect(computeQty({ base: 0, perGuest: 0.125, min: 1 }, 2)).toBe(1);
    expect(computeQty({ base: 2, perGuest: 0.05, max: 4 }, 200)).toBe(4);
    expect(computeQty({ base: 0, perGuest: 1, roundTo: 6 }, 50)).toBe(54);
  });

  it("legt uit hoe een aantal is berekend", () => {
    expect(explainQty({ base: 0, perGuest: 0.125, min: 1 }, 50)).toBe("1 per 8 gasten: 50 ÷ 8 = 6,3 → 7");
    expect(explainQty({ base: 0, perGuest: 1, roundTo: 6 }, 50)).toBe("1 per gast: 50 · afgerond op hele verpakkingen van 6 → 54");
    expect(explainQty({ base: 1, perGuest: 0 }, 50)).toBe("vast aantal: 1 → 1");
    expect(explainQty({ base: 0, perGuest: 0.8, min: 4 }, 20)).toBe("0,8 per gast: 0,8 × 20 = 16 → 16");
  });

  it("schaalt stoelen, tafels en drank mee met het aantal gasten", () => {
    for (const [g, chairs] of [[20, 16], [40, 32], [60, 48]] as const) {
      const p = generateProposal({ ...base, partyType: "jubileumfeest", guests: g, location: "binnen" }, PARTY_TYPES.find((x) => x.slug === "jubileumfeest")!, ARTICLES);
      expect(p.lines.find((l) => l.articleSlug === "klapstoel")?.qty).toBe(chairs);
    }
  });
});

describe("voorstel zomerfeest (50 personen, tuin)", () => {
  const p = generateProposal(base, zomer, ARTICLES);
  const by = (s: string) => p.lines.find((l) => l.articleSlug === s);

  it("bevat BBQ, vlees + vega samen voor alle gasten en een grote tent", () => {
    expect(by("bbq-vlees")!.qty + by("bbq-vega")!.qty).toBe(50);
    expect(by("barbecue")?.qty).toBe(2);
    expect(by("partytent-6x12")).toBeDefined();
    expect(by("partytent-3x6")).toBeUndefined();
  });

  it("zet optionele artikelen klaar maar uit, en alleen-huur-artikelen op 'huren'", () => {
    const optional = p.lines.filter((l) => l.priority === "optioneel");
    expect(optional.length).toBeGreaterThan(0);
    expect(optional.every((l) => l.status === "niet_nodig")).toBe(true);
    expect(by("partytent-6x12")?.status).toBe("huren");
    expect(by("barbecue")?.status).toBe("regelen");
  });

  it("toont een alternatief in plaats van dubbele BBQ-pakketten", () => {
    expect(by("bbq-catering")).toBeUndefined();
    expect(p.suggestions.some((s) => s.articleSlug === "bbq-catering")).toBe(true);
  });

  it("past tenten aan op de beschikbare ruimte", () => {
    const krap = generateProposal({ ...base, areaM2: 40 }, zomer, ARTICLES);
    expect(krap.lines.find((l) => l.articleSlug === "partytent-6x12")).toBeUndefined();
    expect(krap.lines.find((l) => l.articleSlug === "partytent-3x6")?.qty).toBe(2);
    expect(krap.suggestions.some((s) => s.kind === "ruimte")).toBe(true);
  });

  it("voegt decoratie toe die bij de gekozen stijl past", () => {
    const boho = generateProposal({ ...base, style: "bohemian" }, zomer, ARTICLES);
    const stijl = boho.lines.filter((l) => l.source === "stijl").map((l) => l.articleSlug);
    expect(stijl).toEqual(expect.arrayContaining(["droogbloemen", "waxinelichtjes"]));
  });

  it("maakt een takenlijst met huur-taken als er gehuurd wordt", () => {
    expect(p.tasks.some((t) => t.title.startsWith("Huurartikelen reserveren"))).toBe(true);
    expect(p.tasks.some((t) => t.title.includes("BBQ"))).toBe(true);
    expect(p.tasks.some((t) => t.title === "Genieten!")).toBe(true);
  });

  it("voegt artikelen toe op basis van wensen, kinderartikelen voor een kwart van de gasten", () => {
    const w = generateProposal({ ...base, wishes: "Graag karaoke en ook iets voor de kinderen" }, zomer, ARTICLES);
    expect(w.lines.some((l) => l.articleSlug === "karaoke")).toBe(true);
    expect(w.lines.find((l) => l.articleSlug === "snoep")?.qty).toBe(13);
  });

  it("voegt terrasverwarmers toe bij een buitenfeest in de winter", () => {
    const w = generateProposal({ ...base, date: "2027-12-05", partyType: "verjaardagsfeest", location: "beide" }, PARTY_TYPES[1], ARTICLES);
    expect(w.lines.some((l) => l.articleSlug === "terrasverwarmer")).toBe(true);
  });

  it("herberekent aantallen bij meer gasten, maar laat zelf aangepaste aantallen staan", () => {
    const lines = p.lines.map((l) => (l.articleSlug === "barbecue" ? { ...l, qty: 5, qtyManual: true } : l));
    const more = recalcLines(lines, { ...base, guests: 100 }, zomer, ARTICLES);
    expect(more.find((l) => l.articleSlug === "barbecue")?.qty).toBe(5);
    expect(more.find((l) => l.articleSlug === "frisdrank")?.qty).toBe(102);
    expect(explainFor(ARTICLES.find((a) => a.slug === "frisdrank")!, { ...base, guests: 100 }, zomer)).toContain("→ 102");
  });

  it("vlees vult aan als vega wordt uitgezet", () => {
    const off = p.lines.map((l) => (l.articleSlug === "bbq-vega" ? { ...l, status: "niet_nodig" as const } : l));
    expect(recalcLines(off, base, zomer, ARTICLES).find((l) => l.articleSlug === "bbq-vlees")?.qty).toBe(50);
  });
});

describe("tekstanalyse eigen feest", () => {
  it("begrijpt een Hollandse avond voor 35 personen in een partytent", () => {
    const a = analyzeText("Ik wil een gezellige Hollandse avond organiseren voor 35 personen in een partytent.");
    expect(a.guests).toBe(35);
    expect(a.location).toBe("buiten");
    expect(a.themes.map((t) => t.id)).toEqual(expect.arrayContaining(["hollands", "tent"]));
    expect(a.themes.map((t) => t.id)).not.toContain("dansen");
    expect(a.articles.map((x) => x.slug)).toEqual(expect.arrayContaining(["bittergarnituur", "sjoelbak", "partytent-3x6", "vuilniszakken"]));
    expect(a.suggestedName).toBe("Hollandse avond");
  });

  it("herkent kinderfeest en een feeststijl", () => {
    const a = analyzeText("Kinderfeest voor 12 kinderen thuis in boho stijl");
    expect(a.guests).toBe(12);
    expect(a.baseParty).toBe("kinderfeest");
    expect(a.location).toBe("binnen");
    expect(a.style).toBe("bohemian");
  });

  it("zet letterlijk genoemde spullen op de lijst (tuinfeest met bbq en partytent)", () => {
    const a = analyzeText("Ik organiseer een tuinfeest voor 50 personen met een barbecue en een partytent.");
    expect(a.guests).toBe(50);
    expect(a.location).toBe("buiten");
    expect(a.articles.map((x) => x.slug)).toEqual(expect.arrayContaining(["barbecue", "houtskool", "partytent-3x6"]));
  });

  it("herkent gasten in gewone woorden en losse spullen", () => {
    expect(analyzeText("Pensioenfeest op kantoor voor 30 collega's").guests).toBe(30);
    expect(analyzeText("Pensioenfeest op kantoor voor 30 collega's").location).toBe("binnen");
    expect(analyzeText("verjaardag met 10 kindjes").guests).toBe(10);
    expect(analyzeText("feestje met 20 vrienden").guests).toBe(20);
    const s = analyzeText("Strandfeest met een springkussen en een foodtruck").articles.map((x) => x.slug);
    expect(s).toEqual(expect.arrayContaining(["springkussen", "foodtruck"]));
  });

  it("oud en nieuw thuis: geen winterspullen voor buiten door het woord vuurwerk", () => {
    const a = analyzeText("Oud en nieuw thuis met 8 mensen, gourmetten en vuurwerk");
    const slugs = a.articles.map((x) => x.slug);
    expect(a.themes.map((t) => t.id)).toContain("oudnieuw");
    expect(slugs).toEqual(expect.arrayContaining(["gourmetset", "bubbels"]));
    expect(slugs).not.toContain("terrasverwarmer");
    expect(slugs).not.toContain("vuurkorf");
  });

  it("alle trefwoord-artikelen bestaan in de catalogus", () => {
    const known = new Set(ARTICLES.map((x) => x.slug));
    for (const i of ITEM_KEYWORDS) expect(known.has(i.slug), i.slug).toBe(true);
    for (const r of THEME_RULES) for (const x of r.articles) expect(known.has(x.slug), x.slug).toBe(true);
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
    const tasks = generateTasks(base, zomer, [{ articleSlug: "barbecue", status: "huren" }]);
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

  it("stelt ontbrekende essentiële artikelen voor, maar niet wat bewust is uitgezet", () => {
    const s = missingSuggestions(base, [{ articleSlug: "barbecue", name: "Barbecue", status: "regelen" }, { articleSlug: "ehbo", name: "EHBO-set", status: "niet_nodig" }], zomer, ARTICLES);
    expect(s.some((x) => x.articleSlug === "brandblusser")).toBe(true);
    expect(s.some((x) => x.articleSlug === "vuilniszakken")).toBe(true);
    expect(s.some((x) => x.articleSlug === "ehbo")).toBe(false);
  });

  it("telt voortgang: 'heb ik al' telt als geregeld, 'niet nodig' telt niet mee", () => {
    const s = planStats([
      { status: "kopen", done: false },
      { status: "kopen", done: true },
      { status: "in_bezit", done: false },
      { status: "huren", done: false },
      { status: "niet_nodig", done: false },
    ]);
    expect(s).toMatchObject({ needed: 4, settled: 2, toBuy: 1, toRent: 1, owned: 1, notNeeded: 1, percent: 50 });
  });

  it("boodschappenlijst bevat alleen wat nog gekocht, gehuurd of geregeld moet worden", () => {
    const items = generateProposal(base, zomer, ARTICLES).lines.map((l, i) => ({ ...l, done: i === 0 }));
    const list = shoppingList(items);
    const count = [...list.kopen, ...list.huren, ...list.regelen].reduce((n, g) => n + g.items.length, 0);
    expect(count).toBe(items.filter((l, i) => i !== 0 && l.status !== "niet_nodig" && l.status !== "in_bezit").length);
  });

  it("gebruikt standaard de eigen partner-tag, en een ingestelde tag gaat voor", () => {
    expect(affiliateUrl("https://www.amazon.nl/s?k=test", "amazon")).toBe("https://www.amazon.nl/s?k=test&tag=defeestplanne-21");
    process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG = "feest-21";
    expect(affiliateUrl("https://www.amazon.nl/s?k=test", "amazon")).toBe("https://www.amazon.nl/s?k=test&tag=feest-21");
    delete process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG;
  });
});

describe("huren of kopen", () => {
  const both = { canBuy: true, canRent: true };
  const buyOnly = { canBuy: true, canRent: false };
  const rentOnly = { canBuy: false, canRent: true };

  it("bepaalt de standaardstatus per keuze", () => {
    expect([defaultStatus(both), defaultStatus(buyOnly), defaultStatus(rentOnly)]).toEqual(["regelen", "regelen", "huren"]);
    expect([defaultStatus(both, "huren"), defaultStatus(buyOnly, "huren"), defaultStatus(rentOnly, "huren")]).toEqual(["huren", "kopen", "huren"]);
    expect([defaultStatus(both, "kopen"), defaultStatus(buyOnly, "kopen"), defaultStatus(rentOnly, "kopen")]).toEqual(["kopen", "kopen", "huren"]);
  });

  it("neemt de keuze mee in het voorstel, behalve bij optionele artikelen", () => {
    const lines = generateProposal({ ...base, acquire: "huren" }, zomer, ARTICLES).lines;
    const bySlug = new Map(ARTICLES.map((a) => [a.slug, a]));
    for (const l of lines) {
      const a = bySlug.get(l.articleSlug!)!;
      expect(l.status, l.name).toBe(l.priority === "optioneel" ? "niet_nodig" : defaultStatus(a, "huren"));
    }
    expect(lines.some((l) => l.status === "huren")).toBe(true);
  });

  it("past bij een andere keuze alleen artikelen aan waar je nog niets mee deed", () => {
    const lines = generateProposal({ ...base, acquire: "kopen" }, zomer, ARTICLES).lines;
    const touched = lines.findIndex((l) => l.status === "kopen");
    const edited = lines.map((l, i) => (i === touched ? { ...l, status: "in_bezit" as const, done: true } : l));
    const next = applyAcquirePref(edited, "kopen", "huren", ARTICLES);
    expect(next[touched].status).toBe("in_bezit");
    const fresh = generateProposal({ ...base, acquire: "huren" }, zomer, ARTICLES).lines;
    next.forEach((l, i) => i !== touched && expect(l.status, l.name).toBe(fresh[i].status));
  });
});

describe("nieuwe thema's", () => {
  it.each([
    ["Koningsdag in de tuin met de buren", "koningsdag"],
    ["We kijken de WK-finale met 20 vrienden", "voetbalfeest"],
    ["Pakjesavond met surprises voor de familie", "sinterklaas"],
    ["Carnaval in de schuur, iedereen verkleed", "carnaval"],
    ["Paasbrunch met eieren zoeken voor de kinderen", "pasen"],
    ["Gender reveal in de tuin", "genderreveal"],
    ["Vrijgezellenfeest voor mijn zus", "vrijgezellenfeest"],
    ["Afscheidsborrel voor een collega die met pensioen gaat", "afscheidsfeest"],
    ["Housewarming in ons nieuwe huis", "housewarming"],
    ["Feestje voor mijn dochter van 14 jaar", "tienerfeest"],
    ["Eerste communie van onze zoon", "communie"],
  ])("herkent '%s' als %s", (text, slug) => {
    expect(analyzeText(text).baseParty).toBe(slug);
  });

  it("geeft elk nieuw feesttype een volledige lijst en minstens één taak", () => {
    for (const p of PARTY_TYPES.filter((x) => x.sortOrder > 10)) {
      expect(p.items.length, p.slug).toBeGreaterThanOrEqual(12);
      expect(p.items.some((i) => i.priority === "essentieel"), p.slug).toBe(true);
      expect(p.tasks.length, p.slug).toBeGreaterThan(0);
    }
  });
});

describe("slimme boodschappenlijst", () => {
  it("zet eten en drinken bij de supermarkt, huur apart, en verliest geen artikelen", async () => {
    const { smartShoppingList, shoppingText, shoppingList: oud } = await import("@/lib/planner/insights");
    const party = PARTY_TYPES.find((p) => p.slug === "buurtfeest")!;
    const p = generateProposal({ partyType: party.slug, name: "Buurtfeest", description: "", date: null, guests: 60, location: "buiten", areaM2: null, style: "", wishes: "" }, party, ARTICLES);
    const s = smartShoppingList(p.lines);
    const count = (g: { items: unknown[] }[]) => g.reduce((n, x) => n + x.items.length, 0);
    const o = oud(p.lines);
    expect(count(s.supermarkt) + count(s.winkel) + count(s.huren) + count(s.regelen)).toBe(count(o.kopen) + count(o.huren) + count(o.regelen));
    expect(s.supermarkt.flatMap((g) => g.items).some((i) => i.articleSlug === "frisdrank")).toBe(true);
    const text = shoppingText(p.lines, { title: "Lijst", unit: () => "x" });
    expect(text).toContain("🛒 Supermarkt");
    expect(text.split("\n")[0]).toBe("Lijst");
  });
});
