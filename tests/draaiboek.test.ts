import { describe, expect, it } from "vitest";
import { PARTY_TYPES } from "@/data/partyTypes";
import { addMinutes, defaultSchedule, isTime, minutesBetween, scheduleText, shiftStart, sortRows } from "@/lib/draaiboek";

describe("draaiboek", () => {
  it("rekent tijden rond middernacht goed", () => {
    expect(addMinutes("23:30", 60)).toBe("00:30");
    expect(addMinutes("01:00", -90)).toBe("23:30");
    expect(minutesBetween("20:00", "00:30")).toBe(270);
    expect(minutesBetween("20:00", "18:00")).toBe(-120);
  });
  it("heeft voor elk feest een geldig voorstel", () => {
    for (const p of PARTY_TYPES) {
      const s = defaultSchedule(p.slug);
      expect(isTime(s.start)).toBe(true);
      expect(s.rows.length).toBeGreaterThan(3);
      for (const r of s.rows) expect(isTime(r.time), `${p.slug} ${r.title}`).toBe(true);
    }
  });
  it("sorteert voorbereiding vóór het feest en na middernacht achteraan", () => {
    const s = defaultSchedule("verjaardagsfeest");
    const avond = defaultSchedule("themafeest");
    const sorted = sortRows([...avond.rows].reverse(), avond.start);
    expect(sorted[0].title).toMatch(/Boodschappen/);
    expect(sorted.at(-1)!.title).toMatch(/Opruimen/);
    expect(s.rows[0].time < s.start).toBe(true);
  });
  it("schuift alles mee met de begintijd", () => {
    const s = defaultSchedule("kinderfeest");
    const moved = shiftStart(s.rows, s.start, "15:30");
    expect(moved.find((r) => r.title.startsWith("Kinderen komen"))!.time).toBe("15:30");
    expect(scheduleText("Feest", moved, "15:30").split("\n")[0]).toBe("Draaiboek: Feest");
  });
});

describe("tijd typen", () => {
  it("begrijpt verschillende schrijfwijzen", async () => {
    const { parseTime } = await import("@/lib/draaiboek");
    expect(parseTime("1615")).toBe("16:15");
    expect(parseTime("16.15")).toBe("16:15");
    expect(parseTime("9")).toBe("09:00");
    expect(parseTime("9u")).toBe("09:00");
    expect(parseTime("7:05")).toBe("07:05");
    expect(parseTime("25:00")).toBeNull();
    expect(parseTime("taart")).toBeNull();
  });
});
