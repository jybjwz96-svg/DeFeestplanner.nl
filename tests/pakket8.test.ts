import { describe, expect, it } from "vitest";
import { googleCalendarUrl, icsFile } from "@/lib/calendar";
import { planLists, rsvpForName, rsvpWhen, type WishItem, type WishlistDetail } from "@/lib/wishlist";

describe("zet in je agenda", () => {
  it("bewaart datum en tijden in het merkteken", () => {
    expect(rsvpForName("2026-12-24", "19:30", "23:00")).toBe("#aanmelden 2026-12-24 19:30-23:00");
    expect(rsvpForName("2026-12-24", "19:30")).toBe("#aanmelden 2026-12-24 19:30");
    expect(rsvpForName("2026-12-24", "", "23:00")).toBe("#aanmelden 2026-12-24");
    expect(rsvpForName("2026-12-24", "19:30", "23:00").length).toBeLessThanOrEqual(60);
    expect(rsvpWhen({ forName: "#aanmelden 2026-12-24 19:30-23:00" })).toEqual({ date: "2026-12-24", time: "19:30", end: "23:00" });
    expect(rsvpWhen({ forName: "#aanmelden" })).toEqual({ date: "", time: "", end: "" });
  });

  it("maakt een geldig agenda-bestand", () => {
    const ics = icsFile({ title: "Lisa wordt 30!", date: "2026-12-24", time: "21:00", end: "01:00", url: "https://www.defeestplanners.nl/aanmelden/abc", uid: "x" }, new Date("2026-12-05T12:00:00Z"));
    expect(ics).toContain("DTSTART;TZID=Europe/Amsterdam:20261224T210000");
    expect(ics).toContain("DTEND;TZID=Europe/Amsterdam:20261225T010000");
    expect(ics).toContain("SUMMARY:Lisa wordt 30!");
    expect(ics.split("\r\n")[0]).toBe("BEGIN:VCALENDAR");
    const allDay = icsFile({ title: "Feest, groot", date: "2026-12-31" });
    expect(allDay).toContain("DTSTART;VALUE=DATE:20261231");
    expect(allDay).toContain("DTEND;VALUE=DATE:20270101");
    expect(allDay).toContain("SUMMARY:Feest\\, groot");
  });

  it("zonder eindtijd duurt het 4 uur", () => {
    expect(icsFile({ title: "x", date: "2026-06-01", time: "15:00" })).toContain("DTEND;TZID=Europe/Amsterdam:20260601T190000");
    expect(googleCalendarUrl({ title: "x", date: "2026-06-01", time: "22:00" })).toContain("dates=20260601T220000%2F20260602T020000");
  });
});

describe("gasten en lijsten op de feestpagina", () => {
  const list = (id: string, forName: string, planId: string | null, updatedAt: string, items: Partial<WishItem>[] = []): WishlistDetail => ({
    list: { id, planId, title: id, forName, surprise: false, shareToken: id, createdAt: updatedAt, updatedAt },
    items: items.map((i, n) => ({ id: n + 1, name: "x", url: null, note: "", qty: 1, sort: n, claimed: false, claimedName: "", ...i })),
  });
  it("kiest per soort de juiste lijst", () => {
    const r = planLists(
      [
        list("wens", "Sem", "P", "2026-12-01", [{ claimed: true }, {}]),
        list("mee", "#meenemen", "P", "2026-12-01", [{ claimed: true }]),
        list("rsvp-los", "#aanmelden 2026-12-24 19:00", null, "2026-12-02", [{ claimed: true, claimedName: "ja", qty: 3 }, { claimed: true, claimedName: "nee" }]),
        list("rsvp-ander", "#aanmelden 2027-01-01", null, "2026-12-03"),
        list("wens-ander", "", "Q", "2026-12-04"),
      ],
      "P",
      "2026-12-24",
    );
    expect(r.wish).toEqual({ id: "wens", count: 2, claimed: 1 });
    expect(r.bring).toEqual({ id: "mee", count: 1, claimed: 1 });
    expect(r.rsvp).toEqual({ id: "rsvp-los", yes: 1, no: 1, persons: 3 });
  });
  it("niets als er nog geen lijsten zijn", () => {
    expect(planLists([], "P", null)).toEqual({ rsvp: null, wish: null, bring: null });
  });
});
