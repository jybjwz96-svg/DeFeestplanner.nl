import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/data/articles";
import { PARTY_TYPES } from "@/data/partyTypes";
import { generateProposal, outdoorPack } from "@/lib/planner/generate";
import { applyLocation, withKeys } from "@/components/checklist/useLocalPlan";
import type { PlanInput } from "@/lib/types";

const kerst = PARTY_TYPES.find((p) => p.slug === "kerstfeest")!;
const input: PlanInput = { partyType: "kerstfeest", name: "Kerstfeest", description: "", date: "2026-12-25", guests: 12, location: "binnen", areaM2: null, style: "", wishes: "" };
const active = (lines: { articleSlug: string | null; status: string }[]) => lines.filter((l) => l.status !== "niet_nodig").map((l) => l.articleSlug);

describe("binnen of buiten", () => {
  it("alle buitenartikelen bestaan in de catalogus", () => {
    const slugs = new Set(ARTICLES.map((a) => a.slug));
    for (const loc of ["buiten", "beide"] as const)
      for (const date of ["2026-12-25", "2027-07-10", "2027-04-10"]) for (const o of outdoorPack({ location: loc, guests: 80, date })) expect(slugs.has(o.slug), o.slug).toBe(true);
  });

  it("binnen: geen partytent of heaters", () => {
    const p = active(generateProposal(input, kerst, ARTICLES).lines);
    expect(p).not.toContain("partytent-3x6");
    expect(p).not.toContain("terrasverwarmer");
  });

  it("kerst buiten: tent, buitenverlichting, stroom, heaters en dekens", () => {
    const p = active(generateProposal({ ...input, location: "buiten" }, kerst, ARTICLES).lines);
    for (const s of ["partytent-3x6", "lichtsnoer", "verlengsnoer", "terrasverwarmer", "dekens", "tentzijwanden"]) expect(p).toContain(s);
  });

  it("zomer buiten: schaduw in plaats van heaters", () => {
    const p = generateProposal({ ...input, location: "buiten", date: "2027-07-10" }, kerst, ARTICLES).lines.map((l) => l.articleSlug);
    expect(p).toContain("schaduwdoek");
    expect(p).not.toContain("terrasverwarmer");
  });

  it("wisselen op een bestaande lijst: buitenspullen erbij en weer weg, aangevinkte blijven", () => {
    const start = withKeys(generateProposal(input, kerst, ARTICLES).lines);
    const buiten = applyLocation(start, input, { ...input, location: "buiten" }, kerst, ARTICLES);
    expect(buiten.map((l) => l.articleSlug)).toContain("partytent-3x6");
    expect(buiten.length).toBeGreaterThan(start.length);
    const metVinkje = buiten.map((l) => (l.articleSlug === "dekens" ? { ...l, done: true } : l));
    const terug = applyLocation(metVinkje, { ...input, location: "buiten" }, input, kerst, ARTICLES);
    const slugs = terug.map((l) => l.articleSlug);
    expect(slugs).not.toContain("partytent-3x6");
    expect(slugs).toContain("dekens");
  });
});

describe("voorgesteld thema", () => {
  it("elk feest heeft een bestaand eerste thema; Kerst begint met Winter wonderland, Pasen met pastel", async () => {
    const { styleById } = await import("@/data/styles");
    for (const p of PARTY_TYPES) expect(styleById(p.styles[0] ?? ""), p.slug).toBeTruthy();
    expect(kerst.styles[0]).toBe("winterwonderland");
    expect(PARTY_TYPES.find((p) => p.slug === "pasen")!.styles[0]).toBe("pastel");
  });
});
