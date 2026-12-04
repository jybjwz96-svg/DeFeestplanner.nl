import { describe, expect, it } from "vitest";
import { countPath } from "@/components/Analytics";
import { startOfTodayNL } from "@/lib/goatcounter";
import { todayInNL } from "@/lib/today";

describe("bezoekers tellen", () => {
  it("telt geen beheer en nooit geheime codes uit links", () => {
    expect(countPath("/beheer")).toBeNull();
    expect(countPath("/feesten/kinderfeest")).toBe("/feesten/kinderfeest");
    expect(countPath("/planning/abc-123")).toBe("/planning/[link]");
    expect(countPath("/samen/TOKEN/print")).toBe("/samen/[link]/print");
    expect(countPath("/cadeaulijst/xyz")).toBe("/cadeaulijst/[link]");
    expect(countPath("/wenslijst")).toBe("/wenslijst");
  });
  it("rekent met de Nederlandse dag", () => {
    // 4 dec 23:30 UTC is in Nederland al 5 dec
    expect(todayInNL(new Date("2026-12-04T23:30:00Z")).getDate()).toBe(5);
    expect(startOfTodayNL(new Date("2026-12-04T16:30:00Z")).toISOString()).toBe("2026-12-03T23:00:00.000Z");
  });
});
