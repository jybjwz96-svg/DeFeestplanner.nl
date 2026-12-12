import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/data/articles";
import { PARTY_TYPES } from "@/data/partyTypes";
import { shopWordFor } from "@/lib/partyShopWord";

const items = (slug: string) => PARTY_TYPES.find((p) => p.slug === slug)!.items.map((i) => i.article);

describe("artikelen per feest", () => {
  it("elk feestartikel bestaat in de catalogus", () => {
    const known = new Set(ARTICLES.map((a) => a.slug));
    for (const p of PARTY_TYPES) for (const i of p.items) expect(known.has(i.article), `${p.slug}: ${i.article}`).toBe(true);
  });
  it("Valentijn heeft romantische spullen en geen algemene feestspullen", () => {
    const v = items("valentijn");
    for (const s of ["rode-rozen", "rozenblaadjes", "valentijn-decoratie", "hartjesballonnen", "bonbons", "champagneglazen"]) expect(v).toContain(s);
    for (const s of ["ballonnen-mix", "lichtsnoer", "polaroid", "tafelkleed"]) expect(v).not.toContain(s);
  });
  it("oud en nieuw heeft eigen versiering in plaats van gekleurde ballonnen", () => {
    const o = items("oud-en-nieuw");
    expect(o).toContain("nieuwjaarsdecoratie");
    expect(o).not.toContain("ballonnen-mix");
  });
  it("algemene versiering zoekt in het thema van het feest; een gekozen stijl gaat voor", () => {
    expect(shopWordFor("ballonnen-mix", "babyshower")).toBe("babyshower");
    expect(shopWordFor("ballonnen-mix", "babyshower", "disco")).toBe("disco");
    expect(shopWordFor("kerstdecoratie", "kerstfeest")).toBeUndefined();
    expect(shopWordFor("ballonnen-mix", "verjaardagsfeest")).toBe("verjaardag");
    expect(shopWordFor("ballonnen-mix", "borrelavond")).toBeUndefined();
  });
});
