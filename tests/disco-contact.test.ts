import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DISCO_STYLES } from "@/components/PartyButton";
import { SOCIAL } from "@/lib/site";

describe("discolamp en contactpagina", () => {
  it("heeft zes verschillende discostijlen", () => {
    expect(DISCO_STYLES).toHaveLength(6);
    expect(new Set(DISCO_STYLES.map((s) => s.id)).size).toBe(6);
    for (const s of DISCO_STYLES) expect(s.lasers || s.cones || s.spots, s.id).toBeTruthy();
  });

  it("toont Coming soon zolang een social-media-account leeg is", () => {
    const src = fs.readFileSync(path.join(__dirname, "../src/app/contact/page.tsx"), "utf8");
    expect(src).toContain("Coming soon");
    expect(src).toContain("SOCIAL.instagram");
    expect(src).toContain("SOCIAL.tiktok");
    expect(typeof SOCIAL.instagram).toBe("string");
  });
});

describe("TikTok-account", () => {
  it("staat ingevuld zonder @", () => {
    expect(SOCIAL.tiktok).toBe("defeestplanners.nl");
  });
});
