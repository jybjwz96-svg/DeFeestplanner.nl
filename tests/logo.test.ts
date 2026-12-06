import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOGO_ART, LOGO_ROUND_SVG } from "@/lib/logoArt";

describe("logo", () => {
  it("tabblad-icoon (icon.svg) is gelijk aan het logo in de code", () => {
    expect(readFileSync("src/app/icon.svg", "utf8").trim()).toBe(LOGO_ROUND_SVG);
  });
  it("tekening blijft binnen de veilige cirkel voor Android-app-iconen", () => {
    const nums = [...LOGO_ART.matchAll(/(?:cx|cy)="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(nums.every((n) => n >= 10 && n <= 90)).toBe(true);
  });
});
