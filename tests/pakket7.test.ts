import { describe, expect, it } from "vitest";
import { calculateAmounts, drinksPerPerson } from "@/lib/amounts";
import { dueLabel } from "@/lib/planner/tasks";
import { forNameOf, isBringList, isRsvpList, rsvpDate, rsvpEntries, rsvpForName, rsvpPublicView, rsvpSummary, type WishItem, type WishlistDetail } from "@/lib/wishlist";
import { rsvpLine, shareText } from "@/lib/invitation";
import { STYLE_MUSIC } from "@/data/music";
import { STYLES } from "@/data/styles";

const item = (id: number, name: string, qty: number, answer: "ja" | "nee", note = ""): WishItem => ({ id, name, url: null, note, qty, sort: id, claimed: true, claimedName: answer });

describe("aanmelden (RSVP)", () => {
  it("merkteken met en zonder datum", () => {
    expect(rsvpForName("2026-12-24")).toBe("#aanmelden 2026-12-24");
    expect(rsvpForName("onzin")).toBe("#aanmelden");
    expect(isRsvpList({ forName: "#aanmelden 2026-12-24" })).toBe(true);
    expect(isBringList({ forName: "#aanmelden" })).toBe(false);
    expect(rsvpDate({ forName: "#aanmelden 2026-12-24" })).toBe("2026-12-24");
    expect(forNameOf({ forName: "#aanmelden 2026-12-24" })).toBe("");
  });

  it("telt personen en verbergt berichtjes en afmeldingen voor gasten", () => {
    const d: WishlistDetail = {
      list: { id: "x", planId: null, title: "Lisa 30", forName: "#aanmelden 2026-12-24", surprise: false, shareToken: "t", createdAt: "", updatedAt: "" },
      items: [item(1, "Sanne", 2, "ja", "vegetarisch"), item(2, "Tom", 1, "nee", "sorry"), item(3, "Piet", 1, "ja")],
    };
    expect(rsvpSummary(rsvpEntries(d.items))).toEqual({ yes: 2, no: 1, persons: 3 });
    const pub = rsvpPublicView(d);
    expect(pub).toEqual({ title: "Lisa 30", date: "2026-12-24", time: "", end: "", coming: [{ name: "Sanne", persons: 2 }, { name: "Piet", persons: 1 }], persons: 3 });
    expect(JSON.stringify(pub)).not.toContain("vegetarisch");
    expect(JSON.stringify(pub)).not.toContain("Tom");
  });

  it("aanmeldlink gaat mee in de deeltekst", () => {
    expect(rsvpLine("https://x.nl/aanmelden/abc")).toBe("✅ Laat even weten of je komt: https://x.nl/aanmelden/abc");
    expect(rsvpLine("javascript:alert(1)")).toBe("");
    const t = shareText({ title: "Feest", intro: "", date: "", time: "", endTime: "", location: "", note: "", host: "", styleId: "", partyType: "", rsvpUrl: "https://x.nl/aanmelden/abc" });
    expect(t).toContain("Laat even weten of je komt");
  });
});

describe("hoeveel heb ik nodig", () => {
  it("rekent drankjes en spullen uit", () => {
    expect(drinksPerPerson(4)).toBe(5);
    const lines = calculateAmounts({ adults: 20, kids: 0, hours: 4, food: "borrel", alcoholShare: 0.5 });
    const get = (w: string) => lines.find((l) => l.what === w)?.amount;
    expect(get("Wijn")).toBe("5 flessen"); // 10 drinkers × 5 = 50 drankjes, helft wijn = 25 glazen
    expect(get("Bier")).toBe("25 flesjes (2 kratten)");
    expect(get("Hapjes")).toBe("180 stuks");
    expect(get("Bekers of glazen")).toBe("50 stuks");
    expect(lines.some((l) => /€|prijs/i.test(l.amount + l.what + (l.hint ?? "")))).toBe(false);
  });
  it("geen alcohol bij alleen kinderen, wel taart", () => {
    const lines = calculateAmounts({ adults: 0, kids: 10, hours: 2, food: "taart", alcoholShare: 0.8 });
    expect(lines.find((l) => l.what === "Bier")).toBeUndefined();
    expect(lines.find((l) => l.what === "Taart")?.amount).toBe("1 taart");
    expect(calculateAmounts({ adults: 0, kids: 0, hours: 4, food: "bbq", alcoholShare: 0 })).toEqual([]);
  });
  it("barbecue rekent vlees", () => {
    const lines = calculateAmounts({ adults: 10, kids: 4, hours: 5, food: "bbq", alcoholShare: 0.5 });
    expect(lines.find((l) => l.what === "Vlees of vega")?.amount).toBe("2,7 kilo");
  });
});

describe("nu belangrijk", () => {
  it("geeft een deadline-label", () => {
    expect(dueLabel(null, -7, "2026-12-01")).toBeNull();
    expect(dueLabel("2026-12-24", -30, "2026-12-01")).toEqual({ text: "nu doen", urgent: true });
    expect(dueLabel("2026-12-24", -23, "2026-12-01")).toEqual({ text: "vandaag", urgent: true });
    expect(dueLabel("2026-12-24", -18, "2026-12-01")).toEqual({ text: "over 5 dagen", urgent: true });
    expect(dueLabel("2026-12-24", -7, "2026-12-01")).toEqual({ text: "over 2 weken", urgent: false });
  });
});

describe("muziek per thema", () => {
  it("elke stijl heeft muziek", () => {
    for (const s of STYLES) expect(STYLE_MUSIC[s.id], s.id).toBeTruthy();
  });
});
