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
    expect(r.some((x) => x.id === "kinderfeest")).toBe(true);
    const k = r.find((x) => x.id === "kinderfeest")!;
    expect(partyStyles.kinderfeest).toContain(k.style);
  });
  it("stelt in december ook iets winters voor bij familie en gezellig", () => {
    const r = findParties({ who: "familie", size: "klein", vibe: "gezellig" }, partyStyles, 11);
    expect(r.slice(0, 2).some((x) => ["kerstfeest", "sinterklaas", "winterfeest"].includes(x.id))).toBe(true);
  });
  it("zet bij een chic feest met vrienden in december geen kerst bovenaan", () => {
    const r = findParties({ who: "vrienden", size: "klein", vibe: "chic" }, partyStyles, 11);
    expect(r[0].id).not.toBe("kerstfeest");
    expect(r.map((x) => x.id)).toContain("diner");
    expect(r.filter((x) => ["kerstfeest", "sinterklaas", "pasen", "carnaval", "koningsdag"].includes(x.id)).length).toBeLessThanOrEqual(1);
  });
  it("geeft altijd vier verschillende voorstellen voor elke combinatie", () => {
    for (const who of ["kinderen", "tieners", "vrienden", "familie", "buren"] as const)
      for (const size of ["klein", "middel", "groot"] as const)
        for (const vibe of ["gezellig", "uitbundig", "chic", "buiten", "verkleden"] as const)
          for (const month of [0, 6, 11]) {
            const r = findParties({ who, size, vibe }, partyStyles, month);
            expect(r.length).toBe(4);
            expect(new Set(r.map((x) => x.id)).size).toBe(4);
            expect(r.every((x) => x.style)).toBe(true);
          }
  });
  it("geeft verschillende uitkomsten voor verschillende antwoorden", () => {
    const firsts = new Set<string>();
    for (const who of ["kinderen", "tieners", "vrienden", "familie", "buren"] as const)
      for (const vibe of ["gezellig", "uitbundig", "chic", "buiten", "verkleden"] as const) firsts.add(findParties({ who, size: "klein", vibe }, partyStyles, 11)[0].id);
    expect(firsts.size).toBeGreaterThanOrEqual(10);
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

import { cleanNames, decodeTicket, drawLots, encodeTicket, validateDraw } from "@/lib/lootjes";
import { BINGO_THEMES, FREE, makeCards, seededRng } from "@/lib/bingo";
import { COSTUME_THEMES } from "@/data/costumes";

describe("lootjes", () => {
  const names = ["Anna", "Bram", "Cor", "Dewi", "Eva"];
  it("iedereen geeft en krijgt precies één lootje, niemand zichzelf", () => {
    for (let s = 1; s < 50; s++) {
      const map = drawLots(names, [], seededRng(s))!;
      expect([...map.keys()].sort()).toEqual([...names].sort());
      expect([...map.values()].sort()).toEqual([...names].sort());
      for (const [g, r] of map) expect(g).not.toBe(r);
    }
  });
  it("houdt rekening met uitzonderingen", () => {
    for (let s = 1; s < 50; s++) {
      const map = drawLots(names, [["Anna", "Bram"]], seededRng(s))!;
      expect(map.get("Anna")).not.toBe("Bram");
      expect(map.get("Bram")).not.toBe("Anna");
    }
  });
  it("meldt onmogelijke situaties", () => {
    expect(validateDraw(["A", "B"])).toMatch(/minstens 3/);
    expect(validateDraw(["A", "B", "C"], [["A", "B"], ["A", "C"]])).toMatch(/lukt het niet/);
  });
  it("schoont namen op", () => {
    expect(cleanNames([" Anna ", "anna", "", "Bram  de  Vries"])).toEqual(["Anna", "Bram de Vries"]);
  });
  it("versluiert en leest een lootje, ook met speciale tekens", () => {
    const t = { giver: "Zoë", receiver: "Jan-Willem", title: "Sinterklaas 🎁", budget: "€ 20", date: "2026-12-05" };
    const code = encodeTicket(t);
    expect(code).not.toContain("Jan");
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeTicket(code)).toEqual(t);
    expect(decodeTicket("onzin")).toBeNull();
  });
});

describe("bingo", () => {
  it("maakt unieke kaarten met 25 vakjes en een vrij midden", () => {
    for (const theme of BINGO_THEMES) {
      expect(theme.words.length, theme.id).toBeGreaterThanOrEqual(24);
      expect(new Set(theme.words).size, theme.id).toBe(theme.words.length);
      const cards = makeCards(theme.words, 20, 42);
      expect(cards).toHaveLength(20);
      for (const c of cards) {
        expect(c).toHaveLength(25);
        expect(c[12]).toBe(FREE);
        expect(new Set(c).size).toBe(25);
      }
      expect(new Set(cards.map((c) => c.join("|"))).size).toBe(20);
    }
  });
});

describe("verkleedideeën", () => {
  it("verwijst alleen naar bestaande feesten en heeft drie outfits per thema", () => {
    const slugs = new Set(PARTY_TYPES.map((p) => p.slug));
    for (const t of COSTUME_THEMES) {
      expect(t.outfits.length).toBe(3);
      for (const p of t.parties) expect(slugs.has(p), `${t.id}: ${p}`).toBe(true);
    }
  });
});

import { mapsSearchUrl, venueKindsFor } from "@/lib/venues";

describe("locatie huren", () => {
  it("geeft voor elk feest passende soorten locaties", () => {
    for (const p of PARTY_TYPES) expect(venueKindsFor(p.slug).length, p.slug).toBeGreaterThan(1);
    expect(venueKindsFor("kinderfeest")[0].id).toBe("pannenkoekenhuis");
    expect(venueKindsFor("vrijgezellenfeest").map((k) => k.id)).toEqual(expect.arrayContaining(["kartbaan", "karaoke", "irishpub"]));
    expect(venueKindsFor("onbekend").length).toBeGreaterThan(0);
    expect(venueKindsFor("babyshower", 120).map((k) => k.id)).toContain("partycentrum");
  });
  it("maakt een Google Maps-zoeklink", () => {
    expect(mapsSearchUrl("feestzaal huren", " Den  Haag ")).toBe("https://www.google.com/maps/search/?api=1&query=feestzaal%20huren%20Den%20Haag");
    expect(mapsSearchUrl("feestzaal huren", "Utrecht", { lat: 52.09071, lng: 5.12142 })).toBe("https://www.google.com/maps/search/feestzaal%20huren/@52.091,5.121,13z");
  });
});

describe("spotify-playlists", () => {
  it("heeft voor elk feest een echte playlist", () => {
    for (const p of PARTY_TYPES) {
      const pl = musicFor(p.slug).playlist;
      expect(pl, p.slug).toBeDefined();
      expect(pl!.id).toMatch(/^[A-Za-z0-9]{22}$/);
    }
  });
});

import { ARTICLE_GROUPS, activeGroups, groupLines } from "@/data/articleGroups";
import { ARTICLES } from "@/data/articles";
import { CATEGORIES } from "@/data/categories";

describe("checklist-groepen", () => {
  it("bevatten alleen bestaande artikelen, elk in hooguit één groep", () => {
    const slugs = new Set(ARTICLES.map((a) => a.slug));
    const seen = new Set<string>();
    for (const g of ARTICLE_GROUPS) {
      expect(CATEGORIES.some((c) => c.slug === g.category)).toBe(true);
      for (const m of g.members) {
        expect(slugs.has(m), m).toBe(true);
        expect(seen.has(m), m).toBe(false);
        seen.add(m);
      }
    }
  });
  it("bundelt de kerstboomspullen tot één regel", () => {
    const kerst = PARTY_TYPES.find((p) => p.slug === "kerstfeest")!;
    const lines = kerst.items.map((i) => ({ articleSlug: i.article }));
    const entries = groupLines(lines);
    expect(entries.length).toBeLessThan(lines.length * 0.7);
    const boom = entries.find((e) => e.kind === "groep" && e.group.id === "kerstboom");
    expect(boom && boom.kind === "groep" ? boom.lines.map((l) => l.articleSlug) : []).toEqual(["kerstboom", "kerstdecoratie", "kerstverlichting"]);
  });
  it("laat een groep met maar één artikel gewoon los staan", () => {
    expect(activeGroups([{ articleSlug: "taart" }, { articleSlug: null }]).size).toBe(0);
    expect(groupLines([{ articleSlug: "taart" }])[0].kind).toBe("los");
  });
});

import { shopArticlesFor } from "@/lib/shopping";

describe("shoppen per feest", () => {
  it("geeft voor elk feest koopbare spullen, onmisbare eerst", () => {
    for (const p of PARTY_TYPES) {
      const list = shopArticlesFor(p, ARTICLES);
      expect(list.length, p.slug).toBeGreaterThanOrEqual(3);
      expect(list.every((x) => x.article.canBuy)).toBe(true);
      const prios = list.map((x) => x.priority);
      expect(prios.indexOf("essentieel") === -1 || prios.lastIndexOf("essentieel") < Math.max(prios.indexOf("aanbevolen"), prios.indexOf("optioneel"), 999)).toBe(true);
    }
  });
});
