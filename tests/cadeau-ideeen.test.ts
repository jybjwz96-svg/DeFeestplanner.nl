import { describe, expect, it } from "vitest";
import { ADULT, AGE_OPTIONS, GIFT_IDEAS, ageFromText, bolAgeQuery, giftIdeas, interestsFor, intertoysAge, parseAge } from "@/lib/giftIdeas";
import { shopClick } from "@/components/Analytics";

describe("cadeau-ideeën op leeftijd", () => {
  it("heeft voor elke leeftijd minstens 8 ideeën", () => {
    for (const age of AGE_OPTIONS) {
      expect(giftIdeas(age).length, `leeftijd ${age}`).toBeGreaterThanOrEqual(8);
      expect(giftIdeas(age, "jongen").length).toBeGreaterThanOrEqual(8);
      expect(giftIdeas(age, "meisje").length).toBeGreaterThanOrEqual(8);
    }
  });

  it("geeft alleen ideeën die bij de leeftijd passen", () => {
    for (const age of AGE_OPTIONS) for (const idea of giftIdeas(age)) expect(age >= idea.min && age <= idea.max).toBe(true);
    expect(giftIdeas(1).map((x) => x.name)).not.toContain("Skateboard");
    expect(giftIdeas(ADULT).map((x) => x.name)).not.toContain("Rammelaar");
  });

  it("laat ideeën voor de andere groep weg en zet passende eerst", () => {
    expect(giftIdeas(9, "jongen").map((x) => x.name)).not.toContain("LEGO Friends");
    expect(giftIdeas(9, "meisje").map((x) => x.name)).not.toContain("LEGO Technic");
    expect(giftIdeas(9, "meisje")[0].who).toBe("meisje");
    // "maakt niet uit" toont alles
    expect(giftIdeas(9).map((x) => x.name)).toEqual(expect.arrayContaining(["LEGO Friends", "LEGO Technic"]));
  });

  it("filtert op interesse en toont alleen interesses met genoeg ideeën", () => {
    expect(giftIdeas(7, "iedereen", "buiten").every((x) => x.interest === "buiten")).toBe(true);
    for (const age of AGE_OPTIONS) for (const x of interestsFor(age)) expect(giftIdeas(age, "iedereen", x.id).length).toBeGreaterThanOrEqual(2);
  });

  it("heeft unieke namen en nette zoektermen", () => {
    expect(new Set(GIFT_IDEAS.map((x) => x.name)).size).toBe(GIFT_IDEAS.length);
    for (const x of GIFT_IDEAS) {
      expect(x.name.length).toBeLessThanOrEqual(60);
      expect(x.q).toMatch(/^[a-z0-9 ]+$/);
      expect(x.min).toBeLessThanOrEqual(x.max);
    }
  });

  it("linkt naar de juiste leeftijdspagina van Intertoys", () => {
    expect(intertoysAge(0).url).toBe("https://www.intertoys.nl/speelgoed-0-tot-12-maanden");
    expect(intertoysAge(3).url).toBe("https://www.intertoys.nl/speelgoed-3-tot-4-jaar");
    expect(intertoysAge(5).url).toBe("https://www.intertoys.nl/speelgoed-4-tot-6-jaar");
    expect(intertoysAge(6).url).toBe("https://www.intertoys.nl/speelgoed-6-tot-8-jaar");
    expect(intertoysAge(9).url).toBe("https://www.intertoys.nl/speelgoed-8-tot-10-jaar");
    expect(intertoysAge(13).url).toBe("https://www.intertoys.nl/speelgoed-12-jaar-en-ouder");
    expect(intertoysAge(ADULT).url).toBe("https://www.intertoys.nl/speelgoed-voor-volwassenen");
  });

  it("haalt de leeftijd uit titel of webadres", () => {
    expect(ageFromText("Verlanglijstje van Sem (6 jaar)")).toBe(6);
    expect(ageFromText("Sara wordt 40 jaar")).toBe(ADULT);
    expect(ageFromText("Babyshower")).toBeNull();
    expect(parseAge("0")).toBe(0);
    expect(parseAge("7")).toBe(7);
    expect(parseAge("abc")).toBeNull();
    expect(parseAge(null)).toBeNull();
  });

  it("zoekt bij bol op leeftijd", () => {
    expect(bolAgeQuery(6)).toBe("cadeau 6 jaar");
    expect(bolAgeQuery(6, "meisje")).toBe("cadeau meisje 6 jaar");
    expect(bolAgeQuery(0)).toBe("speelgoed baby");
  });

  it("telt klikken naar Intertoys", () => {
    expect(shopClick("https://www.intertoys.nl/speelgoed-6-tot-8-jaar", "leeftijd/6 tot 8 jaar")?.path).toBe("klik-intertoys/leeftijd/6-tot-8-jaar");
  });
});
