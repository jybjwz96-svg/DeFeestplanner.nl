import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GUIDES, guideForParty } from "@/data/guides";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";

const APP = path.join(__dirname, "../src/app");

describe("vindbaarheid in Google", () => {
  it("sitemap en robots gebruiken het hoofdadres met www", () => {
    const urls = sitemap().map((u) => u.url);
    expect(urls.every((u) => u.startsWith("https://www.defeestplanners.nl"))).toBe(true);
    expect(new Set(urls).size).toBe(urls.length);
    expect(robots().sitemap).toBe("https://www.defeestplanners.nl/sitemap.xml");
  });

  it("elke vaste pagina in de sitemap heeft een canonical-adres", () => {
    for (const { url } of sitemap()) {
      const p = new URL(url).pathname;
      if (p === "/" || p.split("/").length > 2) continue;
      const src = fs.readFileSync(path.join(APP, p, "page.tsx"), "utf8");
      expect(src, p).toContain(`canonical: "${p}"`);
    }
    expect(fs.readFileSync(path.join(APP, "page.tsx"), "utf8")).toContain('canonical: "/"');
  });

  it("gidsen hebben unieke adressen, korte titels en beschrijvingen", () => {
    expect(new Set(GUIDES.map((g) => g.slug)).size).toBe(GUIDES.length);
    for (const g of GUIDES) {
      expect(g.title.length, g.slug).toBeLessThanOrEqual(65);
      expect(g.description.length, g.slug).toBeGreaterThan(80);
      expect(g.description.length, g.slug).toBeLessThanOrEqual(170);
      expect(g.steps.length, g.slug).toBeGreaterThanOrEqual(5);
    }
  });

  it("de belangrijkste feesten hebben een gids", () => {
    for (const slug of ["kinderfeest", "verjaardagsfeest", "babyshower", "bruiloft", "vrijgezellenfeest", "housewarming", "genderreveal", "afscheidsfeest", "jubileumfeest", "communie", "themafeest", "buurtfeest", "tienerfeest"]) {
      expect(guideForParty(slug), slug).not.toBeNull();
    }
  });

  it("contactpagina toont alleen het info-adres", () => {
    const src = fs.readFileSync(path.join(APP, "contact/page.tsx"), "utf8") + fs.readFileSync(path.join(__dirname, "../src/lib/site.ts"), "utf8");
    const mails = (src.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? []).map((m) => m.replace(/\.$/, ""));
    expect(new Set(mails)).toEqual(new Set(["info@defeestplanners.nl"]));
  });
});
