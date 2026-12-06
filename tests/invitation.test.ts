import { describe, expect, it } from "vitest";
import { defaultsFor, fileName, formatDateNl, formatTimeNl, referralUrl, shareText, whenLine, wrapText, type InvitationData } from "@/lib/invitation";

const base: InvitationData = {
  intro: "Je bent uitgenodigd!",
  title: "Lisa wordt 30!",
  date: "2026-12-24",
  time: "19:30",
  endTime: "23:00",
  location: "Dorpsstraat 12, Utrecht",
  note: "Dresscode: wit",
  host: "Lisa",
  styleId: "modern",
  partyType: "verjaardagsfeest",
};

describe("uitnodiging", () => {
  it("schrijft datum en tijd in het Nederlands", () => {
    expect(formatDateNl("2026-12-24")).toBe("donderdag 24 december 2026");
    expect(formatDateNl("2026-02-30")).toBe("");
    expect(formatDateNl("")).toBe("");
    expect(formatTimeNl("19:30", "23:00")).toBe("19.30 – 23.00 uur");
    expect(formatTimeNl("19:30")).toBe("vanaf 19.30 uur");
    expect(formatTimeNl("")).toBe("");
    expect(whenLine(base)).toBe("donderdag 24 december 2026 · 19.30 – 23.00 uur");
    expect(whenLine({ date: "", time: "", endTime: "" })).toBe("");
  });

  it("deeltekst bevat de gegevens en een link naar DeFeestplanners", () => {
    const t = shareText(base);
    expect(t).toContain("Lisa wordt 30!");
    expect(t).toContain("📍 Dorpsstraat 12, Utrecht");
    expect(t).toContain("https://www.defeestplanners.nl/feesten/verjaardagsfeest?utm_source=uitnodiging");
    expect(t).not.toMatch(/\n{3,}/);
    const leeg = shareText({ ...base, date: "", time: "", location: "", note: "", host: "" });
    expect(leeg).toContain("DeFeestplanners.nl");
    expect(leeg).not.toMatch(/\n{3,}/);
  });

  it("maakt een nette verwijzing en bestandsnaam", () => {
    expect(referralUrl()).toBe("https://www.defeestplanners.nl/?utm_source=uitnodiging&utm_medium=delen");
    expect(fileName("Lisa wordt 30!")).toBe("uitnodiging-lisa-wordt-30.png");
    expect(fileName("Café Zoë")).toBe("uitnodiging-cafe-zoe.png");
    expect(fileName("!!!")).toBe("uitnodiging.png");
  });

  it("breekt tekst af en kort te lange tekst in", () => {
    const measure = (s: string) => s.length * 10;
    expect(wrapText("een twee drie vier", 90, measure)).toEqual(["een twee", "drie vier"]);
    const lines = wrapText("a b c d e f g h i j k l", 30, measure, 2);
    expect(lines).toHaveLength(2);
    expect(lines[1].endsWith("…")).toBe(true);
  });

  it("heeft standaardtekst voor elk feesttype", () => {
    expect(defaultsFor("bruiloft").intro).toBe("Wij gaan trouwen!");
    expect(defaultsFor("onbekend", "Mijn feest").title).toBe("Mijn feest");
  });
});
