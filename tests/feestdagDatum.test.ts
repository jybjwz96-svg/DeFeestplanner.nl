import { describe, expect, it } from "vitest";
import { holidayDate } from "@/lib/holidayDate";
import { PARTY_TYPES } from "@/data/partyTypes";

describe("datum alvast invullen bij feestdagen", () => {
  const dec7 = new Date(2026, 11, 7);
  it("kerst, oud en nieuw, sinterklaas", () => {
    expect(holidayDate("kerstfeest", dec7)?.date).toBe("2026-12-25");
    expect(holidayDate("oud-en-nieuw", dec7)?.date).toBe("2026-12-31");
    // Pakjesavond is al geweest: volgend jaar
    expect(holidayDate("sinterklaas", dec7)?.date).toBe("2027-12-05");
  });
  it("Pasen, Valentijn, Koningsdag, carnaval in 2027", () => {
    expect(holidayDate("pasen", dec7)?.date).toBe("2027-03-28");
    expect(holidayDate("valentijn", dec7)?.date).toBe("2027-02-14");
    expect(holidayDate("koningsdag", dec7)?.date).toBe("2027-04-27");
    expect(holidayDate("carnaval", dec7)?.date).toBe("2027-02-07");
  });
  it("Koningsdag op zondag schuift naar zaterdag 26 april", () => {
    expect(holidayDate("koningsdag", new Date(2025, 0, 1))?.date).toBe("2025-04-26");
  });
  it("vandaag telt mee; geen vaste dag = null", () => {
    expect(holidayDate("kerstfeest", new Date(2026, 11, 25))?.date).toBe("2026-12-25");
    expect(holidayDate("verjaardagsfeest", dec7)).toBeNull();
    expect(holidayDate(null, dec7)).toBeNull();
  });
  it("Valentijnsdag is een feest", () => {
    expect(PARTY_TYPES.some((p) => p.slug === "valentijn")).toBe(true);
  });
});

describe("luxere hapjes bij Oud en Nieuw", async () => {
  const { snacksForParty } = await import("@/data/snacks");
  it("feestpagina toont eerst de luxe hapjes", () => {
    expect(snacksForParty("oud-en-nieuw", 3).map((s) => s.id)).toEqual(["blini-zalm", "carpaccio-rolletjes", "gamba-knoflook"]);
    expect(snacksForParty("oud-en-nieuw", 50).length).toBeGreaterThanOrEqual(20);
    expect(snacksForParty("oud-en-nieuw", 50).every((s) => s.recipe || s.name)).toBe(true);
  });
});
