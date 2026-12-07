import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { PARTY_TYPES } from "@/data/partyTypes";
import { STICKERS, defaultsFor, inviteIdeas, shareText, type InvitationData } from "@/lib/invitation";
import { DESIGNS, cardPalette } from "@/components/invitation/drawInvitation";

const base: InvitationData = { intro: "Kom je?", title: "Feest", date: "", time: "", endTime: "", location: "", note: "", host: "", styleId: "modern", partyType: "" };

describe("uitnodiging: luxer en meer ideeën", () => {
  it("heeft tekstideeën voor elk feest", () => {
    for (const p of PARTY_TYPES) {
      const ideas = inviteIdeas(p.slug);
      expect(ideas.length, p.slug).toBeGreaterThanOrEqual(4);
      expect(defaultsFor(p.slug).title, p.slug).toBeTruthy();
      for (const i of ideas) expect(i.title.length).toBeLessThanOrEqual(60);
    }
  });

  it("zet dresscode en programma in de deeltekst", () => {
    const t = shareText({ ...base, dresscode: "Wit", program: "19.00 borrel · 20.00 diner" });
    expect(t).toContain("👗 Dresscode: Wit");
    expect(t).toContain("🕖 19.00 borrel");
    expect(shareText(base)).not.toContain("Dresscode");
  });

  it("heeft luxe ontwerpen met eigen kleuren", () => {
    expect(DESIGNS.length).toBeGreaterThanOrEqual(7);
    expect(DESIGNS.filter((d) => d.luxe).length).toBeGreaterThanOrEqual(3);
    const pal: [string, string, string, string] = ["#fff", "#eee", "#c00", "#111"];
    expect(cardPalette("feest", pal)).toBe(pal);
    expect(cardPalette("goud", pal)).not.toBe(pal);
    expect(STICKERS.length).toBeGreaterThan(10);
  });
});

describe("gebruikersbeoordeling", () => {
  it("opslaan neemt de datum van de checklist mee", () => {
    const src = fs.readFileSync("src/components/checklist/SavePlanPanel.tsx", "utf8");
    expect(src).toContain("useEffect(() => setDate(input.date");
  });

  it("discolampje zit in de kop en niet meer zwevend", () => {
    expect(fs.readFileSync("src/components/PartyButton.tsx", "utf8")).not.toContain("fixed bottom-3 left-3");
    expect(fs.readFileSync("src/components/SiteHeader.tsx", "utf8")).toContain("<PartyButton />");
  });
});
