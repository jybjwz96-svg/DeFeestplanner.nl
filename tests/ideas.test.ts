import { describe, expect, it } from "vitest";
import { daysAwayLabel, easterSunday, upcomingOccasions } from "@/data/seasons";
import { findParties } from "@/lib/partyFinder";
import { templateText, buildPrompt } from "@/lib/texts";
import { GAMES, gamesForParty } from "@/data/games";
import { PARTY_TYPES } from "@/data/partyTypes";
import { musicFor, spotifyUrl } from "@/data/music";
import { fileName, shareText, thankYouDefaults } from "@/lib/invitation";
import { countdownText } from "@/components/Countdown";

const partyStyles = Object.fromEntries(PARTY_TYPES.map((p) => [p.slug, p.styles]));

describe("feestkalender", () => {
  it("rekent Pasen goed uit", () => {
    expect(easterSunday(2026).toDateString()).toBe(new Date(2026, 3, 5).toDateString());
    expect(easterSunday(2027).toDateString()).toBe(new Date(2027, 2, 28).toDateString());
  });
  it("toont begin december eerst Sinterklaas, Kerst en Oud en Nieuw", () => {
    const list = upcomingOccasions(new Date(2026, 11, 3), 3);
    expect(list.map((o) => o.occasion.id)).toEqual(["sinterklaas", "kerst", "oudjaar"]);
    expect(list[0].daysAway).toBe(2);
  });
  it("loopt door naar het volgende jaar", () => {
    const list = upcomingOccasions(new Date(2026, 11, 28), 3);
    expect(list.map((o) => o.occasion.id)).toEqual(["oudjaar", "carnaval", "valentijn"]);
    expect(list[1].date.toDateString()).toBe(new Date(2027, 1, 7).toDateString());
  });
  it("maakt leesbare labels", () => {
    expect(daysAwayLabel(0)).toBe("vandaag!");
    expect(daysAwayLabel(1)).toBe("morgen");
    expect(daysAwayLabel(5)).toBe("over 5 dagen");
  });
});

describe("aftelklok", () => {
  it("telt af", () => {
    expect(countdownText(12)).toEqual({ big: "12", small: "dagen tot het feest" });
    expect(countdownText(0).small).toContain("Vandaag");
    expect(countdownText(-3).big).toBe("✓");
  });
});

describe("spelletjes en muziek", () => {
  it("heeft voor elk feest minstens één spelletje", () => {
    for (const p of PARTY_TYPES) expect(gamesForParty(p.slug).length, p.slug).toBeGreaterThan(0);
  });
  it("verwijst alleen naar bestaande feesten", () => {
    const slugs = new Set(PARTY_TYPES.map((p) => p.slug));
    for (const g of GAMES) for (const s of g.parties) expect(slugs.has(s), `${g.id}: ${s}`).toBe(true);
  });
  it("heeft muziek voor elk feest", () => {
    expect(musicFor("sinterklaas").query).toBe("sinterklaasliedjes");
    expect(spotifyUrl("a b")).toBe("https://open.spotify.com/search/a%20b/playlists");
  });
});

describe("feestkeuzehulp", () => {
  it("stelt een kinderfeest voor bij kinderen", () => {
    const r = findParties({ who: "kinderen", size: "klein", vibe: "uitbundig" }, partyStyles, 5);
    expect(r[0].party).toBe("kinderfeest");
    expect(partyStyles.kinderfeest).toContain(r[0].style);
  });
  it("stelt in december iets winters voor bij familie en gezellig", () => {
    const r = findParties({ who: "familie", size: "klein", vibe: "gezellig" }, partyStyles, 11);
    expect(["kerstfeest", "sinterklaas", "winterfeest"]).toContain(r[0].party);
  });
  it("geeft altijd drie verschillende feesten", () => {
    const r = findParties({ who: "buren", size: "groot", vibe: "buiten" }, partyStyles, 6);
    expect(new Set(r.map((x) => x.party)).size).toBe(3);
  });
});

describe("teksthulp", () => {
  it("vult een Sinterklaasgedicht met naam en cadeau", () => {
    const t = templateText({ kind: "sinterklaasgedicht", forWhom: "Joep", details: "is altijd te laat", tone: "grappig", gift: "een wekker" });
    expect(t).toContain("Joep");
    expect(t).toContain("een wekker");
    expect(t.trim().endsWith("Sint en Piet")).toBe(true);
  });
  it("maakt een speech zonder lege blokken", () => {
    const t = templateText({ kind: "speech", forWhom: "oma", details: "", tone: "lief" });
    expect(t).toContain("Op oma!");
    expect(t).not.toMatch(/\n{3,}/);
  });
  it("noemt het cadeau alleen in de prompt bij Sinterklaas", () => {
    expect(buildPrompt({ kind: "bedankje", forWhom: "Kim", details: "", tone: "lief", gift: "bloemen" }).user).not.toContain("bloemen");
    expect(buildPrompt({ kind: "sinterklaasgedicht", forWhom: "Kim", details: "", tone: "lief", gift: "bloemen" }).user).toContain("bloemen");
  });
});

describe("bedankkaartje", () => {
  it("heeft eigen tekst, bestandsnaam en deeltekst", () => {
    expect(thankYouDefaults("bruiloft").intro).toBe("Dank jullie wel");
    expect(fileName("Wat een feest!", "bedankt")).toBe("bedankkaartje-wat-een-feest.png");
    const text = shareText({ ...thankYouDefaults(""), date: "", time: "", endTime: "", location: "", host: "Lisa", styleId: "modern", partyType: "", kind: "bedankt" });
    expect(text).toContain("Kaartje gemaakt met");
    expect(text).toContain("utm_source=bedankkaartje");
    expect(text).not.toContain("📅");
  });
});

import { COCKTAILS, drinksForParty } from "@/data/cocktails";
import { SNACKS, snacksForParty } from "@/data/snacks";

describe("hapjes en drankjes per feest", () => {
  const slugs = new Set(PARTY_TYPES.map((p) => p.slug));
  it("verwijst alleen naar bestaande feesten", () => {
    for (const s of SNACKS) for (const p of s.parties) expect(slugs.has(p), `${s.id}: ${p}`).toBe(true);
    for (const c of COCKTAILS) for (const p of c.parties ?? []) expect(slugs.has(p), `${c.id}: ${p}`).toBe(true);
  });
  it("heeft voor elk feest hapjes en een alcoholvrij drankje", () => {
    for (const p of PARTY_TYPES) {
      expect(snacksForParty(p.slug).length, p.slug).toBeGreaterThan(0);
      expect(drinksForParty(p.slug).mocktails.length, p.slug).toBeGreaterThan(0);
    }
  });
  it("stelt geen alcohol voor bij een kinderfeest", () => {
    expect(drinksForParty("kinderfeest").cocktails).toEqual([]);
  });
  it("heeft kerstboompjes bij Kerst en bitterballen bij Koningsdag", () => {
    expect(snacksForParty("kerstfeest").map((s) => s.id)).toContain("bladerdeeg-kerstboompjes");
    expect(snacksForParty("koningsdag").map((s) => s.id)).toContain("hollandse-borrelplank");
  });
});
