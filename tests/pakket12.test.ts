import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import { AWIN_ADVERTISERS, affiliateUrl, awinUrl, hasAffiliate } from "@/lib/affiliate";
import { providerForUrl } from "@/lib/productLinkForm";
import { smartReminders } from "@/lib/reminders";
import { planToIcs } from "@/lib/export/ics";
import { planStats, smartShoppingList } from "@/lib/planner/insights";
import { budgetSchema, planLineSchema } from "@/lib/validation";
import { NAV_GROUPS } from "@/components/SiteHeader";
import type { PlanLine } from "@/lib/types";

const line = (name: string, status: PlanLine["status"], done = false): PlanLine => ({ articleSlug: null, name, category: "decoratie", qty: 1, qtyManual: false, unit: "stuk", status, done, priority: "aanbevolen", note: "", source: "handmatig" });

describe("pakket 12: menu", () => {
  it("heeft vijf hoofdgroepen en houdt alle bestaande pagina's bereikbaar", () => {
    expect(NAV_GROUPS.map((g) => g.label)).toEqual(["Feest plannen", "Feesthulpjes", "Shoppen", "Inspiratie", "Feestkalender"]);
    const hrefs = NAV_GROUPS.flatMap((g) => [g.href, ...g.items.map((i) => i[1])]).filter(Boolean) as string[];
    for (const dir of fs.readdirSync("src/app", { withFileTypes: true })) {
      if (!dir.isDirectory() || !fs.existsSync(`src/app/${dir.name}/page.tsx`)) continue;
      if (["beheer", "catalogus", "contact", "over-ons", "privacy", "voorwaarden", "aanmelden", "overzetten", "inloggen"].includes(dir.name)) continue;
      expect(hrefs, dir.name).toContain(`/${dir.name}`);
    }
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});

describe("pakket 12: status Besteld", () => {
  it("wordt geaccepteerd, telt apart en staat niet meer bij 'nog kopen'", () => {
    expect(planLineSchema.shape.status.safeParse("besteld").success).toBe(true);
    const s = planStats([line("a", "kopen"), line("b", "besteld"), line("c", "kopen", true)]);
    expect(s.toBuy).toBe(1);
    expect(s.ordered).toBe(1);
    const list = smartShoppingList([line("Slinger", "kopen"), line("Partytent", "besteld")]);
    expect(list.winkel.flatMap((g) => g.items.map((i) => i.name))).toEqual(["Slinger"]);
    expect(list.besteld.flatMap((g) => g.items.map((i) => i.name))).toEqual(["Partytent"]);
  });

  it("databasemigratie staat besteld toe en maakt plan_budgets, zonder gegevens te verliezen", async () => {
    const db = new PGlite();
    await db.exec(fs.readFileSync("supabase/migrations/20261201000001_init.sql", "utf8"));
    await db.exec(fs.readFileSync("supabase/migrations/20261202000001_v2.sql", "utf8"));
    await db.exec("insert into plans (id, owner_id, name, guests, location, share_token) values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'Test', 10, 'binnen', 'abc')").catch(() => undefined);
    const mig = fs.readFileSync("supabase/migrations/20261207000001_besteld_budget.sql", "utf8");
    await db.exec(mig);
    await db.exec(mig); // twee keer mag
    await expect(db.exec("insert into plan_items (plan_id, name, category, qty, unit, status, priority, source) select id, 'x', 'c', 1, 'stuk', 'besteld', 'aanbevolen', 'handmatig' from plans limit 1")).resolves.toBeDefined();
    await expect(db.exec("insert into plan_items (plan_id, name, category, qty, unit, status, priority, source) select id, 'x', 'c', 1, 'stuk', 'onzin', 'aanbevolen', 'handmatig' from plans limit 1")).rejects.toThrow();
    const t = await db.query<{ n: number }>("select count(*)::int as n from information_schema.tables where table_name = 'plan_budgets'");
    expect(t.rows[0].n).toBe(1);
  });
});

describe("pakket 12: budget", () => {
  it("controleert budget en uitgaven", () => {
    expect(budgetSchema.safeParse({ budget: 250, entries: [{ id: "a1", what: "Ballonnen", amount: 12.5 }] }).success).toBe(true);
    expect(budgetSchema.safeParse({ budget: -1, entries: [] }).success).toBe(false);
    expect(budgetSchema.safeParse({ budget: null, entries: [{ id: "a1", what: "", amount: 1 }] }).success).toBe(false);
  });
});

describe("pakket 12: Awin", () => {
  it("zet alleen goedgekeurde winkels via Awin (PartyPro), de rest blijft een gewone link", () => {
    expect(AWIN_ADVERTISERS.partypro.mid).toBe(102231);
    expect(hasAffiliate("partypro")).toBe(true);
    for (const [id, a] of Object.entries(AWIN_ADVERTISERS)) {
      if (id === "partypro") continue;
      expect(a.mid, id).toBeNull();
      expect(hasAffiliate(id)).toBe(false);
      expect(affiliateUrl("https://www.deubaxxl.nl/partytent", id)).toBe("https://www.deubaxxl.nl/partytent");
    }
  });
  it("maakt een juiste deeplink, en nooit dubbel", () => {
    const u = awinUrl("https://www.deubaxxl.nl/partytent", 12345);
    expect(u).toBe("https://www.awin1.com/cread.php?awinmid=12345&awinaffid=3180085&ued=https%3A%2F%2Fwww.deubaxxl.nl%2Fpartytent");
    expect(affiliateUrl(u, "bol")).toBe(u);
    expect(providerForUrl(u)).toBe("deubaxxl");
  });
  it("laat bol en Amazon ongemoeid", () => {
    expect(affiliateUrl("https://www.amazon.nl/dp/B0TEST", "amazon")).toContain("tag=defeestplanne-21");
    expect(affiliateUrl("https://www.bol.com/nl/nl/p/x/1/", "bol")).toContain("partner.bol.com");
  });
});

describe("pakket 12: herinneringen zonder e-mail", () => {
  const plan = { id: "p1", name: "Tuinfeest", date: "2027-01-20" };
  it("waarschuwt op tijd voor bestellen, reserveren en uitnodigen", () => {
    const items = [line("Partytent", "huren"), line("Slingers", "kopen"), line("Ballonnen", "besteld")];
    const r = smartReminders(plan, items, "2027-01-01", { hasInvite: false });
    expect(r.map((x) => x.id).sort()).toEqual(["bestellen", "huren", "uitnodiging"]);
    expect(r.find((x) => x.id === "huren")!.text).toBe("Reserveer partytent, liefst zo snel mogelijk.");
    expect(smartReminders(plan, items, "2026-11-01", { hasInvite: false })).toEqual([]);
    expect(smartReminders(plan, [], "2027-01-01", { hasInvite: true })).toEqual([]);
    expect(smartReminders({ date: null }, items, "2027-01-01")).toEqual([]);
  });
  it("agendabestand heeft meldingen en een bestelmoment", () => {
    const ics = planToIcs(plan, [], "2027-01-01", "", [line("Slingers", "kopen")])!;
    expect(ics).toContain("BEGIN:VALARM");
    expect(ics).toContain("TRIGGER:PT9H");
    expect(ics).toContain("DTSTART;VALUE=DATE:20270110");
    expect(ics).toContain("Spullen bestellen en reserveren voor Tuinfeest");
  });
});

describe("pakket 12: AI-feestontwerper (standaard uit)", async () => {
  const { aiProvider, cleanDesign, runAssistant } = await import("@/lib/assistant");
  it("staat uit zonder sleutel en met AI_ASSISTENT=uit", () => {
    const keep = { ...process.env };
    delete process.env.GEMINI_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    expect(aiProvider()).toBeNull();
    process.env.GEMINI_API_KEY = "x";
    expect(aiProvider()).toBe("gemini");
    process.env.AI_ASSISTENT = "uit";
    expect(aiProvider()).toBeNull();
    process.env = keep;
  });
  it("valt zonder sleutel terug op de gratis assistent", async () => {
    const keep = { ...process.env };
    delete process.env.GEMINI_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    const r = await runAssistant("tuinfeest 40 personen bbq", { articles: [], categories: [], parties: [] });
    expect(r.mode).toBe("regels");
    expect(r.design).toBeUndefined();
    process.env = keep;
  });
  it("schoont het ontwerp op", () => {
    const d = cleanDesign({ sfeer: "Zomers", kleuren: ["#F2C14E", "rood", "#zzzzzz"], decoratie: ["Lampionnen", ""], verlichting: [], hapjes: [], drankjes: [], tips: [] })!;
    expect(d.kleuren).toEqual(["#F2C14E"]);
    expect(d.decoratie).toEqual(["Lampionnen"]);
    expect(cleanDesign({ sfeer: "", decoratie: [], hapjes: [] })).toBeUndefined();
  });
});

describe("bol-toppers: bredere zoekterm als het te smal is", async () => {
  const { queryVariants, pickBest } = await import("@/lib/bolCatalog");
  it("haalt voorvoegsels weg en probeert het hoofdwoord", () => {
    expect(queryVariants("tafelconfetti")).toEqual(["tafelconfetti", "confetti"]);
    expect(queryVariants("feestdecoratie pakket")).toEqual(["feestdecoratie pakket", "decoratie pakket", "feestdecoratie", "decoratie"]);
    expect(queryVariants("ballonnen")).toEqual(["ballonnen"]);
  });
  it("toont in strikte modus nooit producten die er niet over gaan", () => {
    const items = [{ title: "12x Hawai krans", url: "https://www.bol.com/x", rating: 4.5 }];
    expect(pickBest(items, "confetti", 4, false, true)).toEqual([]);
    expect(pickBest([...items, { title: "Confetti goud 100 gram", url: "https://www.bol.com/y", rating: 4.2 }], "confetti", 4, false, true).map((p) => p.title)).toEqual(["Confetti goud 100 gram"]);
  });
});
