import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { pickBest } from "@/lib/bolCatalog";
import { dupKey, isMedia, splitStyled } from "@/lib/bolMatch";

const item = (title: string, extra: Record<string, unknown> = {}) => ({ title, url: `https://www.bol.com/p/${encodeURIComponent(title)}`, rating: 4.5, ...extra });

describe("relevante bol-producten", () => {
  it("geen boek bij ballonnen", () => {
    const list = [item("De rode ballon", { ean: "9789025771234" }), item("Ballonnen boek voor kinderen", { gpc: [{ name: "Boeken" }] }), item("Ballonnen mix 50 stuks", { ean: "8720123456789" })];
    expect(pickBest(list, "ballonnen", 4, false, true).map((p) => p.title)).toEqual(["Ballonnen mix 50 stuks"]);
  });

  it("wel boeken als het artikel zelf een boek is (gastenboek)", () => {
    const list = [item("Gastenboek bruiloft wit", { ean: "9789463541234" })];
    expect(pickBest(list, "gastenboek", 4, false, true)).toHaveLength(1);
  });

  it("geen dvd, cd of games", () => {
    expect(isMedia({ title: "Disco hits (CD)" })).toBe(true);
    expect(isMedia({ title: "Party film", gpc: [{ name: "Films" }] })).toBe(true);
    expect(isMedia({ title: "Discolamp LED", gpc: [{ name: "Feestverlichting" }] })).toBe(false);
  });

  it("ballonnenboog toont geen gewone ballonnen", () => {
    const list = [item("Ballonnen mix 100 stuks"), item("Ballonboog set goud"), item("Ballonnenboog kit pastel")];
    expect(pickBest(list, "ballonnenboog", 4, false, true).map((p) => p.title)).toEqual(["Ballonboog set goud", "Ballonnenboog kit pastel"]);
  });

  it("slaat bijna-dubbele producten over (zelfde product, andere kleur)", () => {
    const list = [item("Confetti goud 100 gram"), item("Confetti zilver 100 gram"), item("Tafelconfetti hartjes")];
    expect(pickBest(list, "confetti", 4, false, true).map((p) => p.title)).toEqual(["Confetti goud 100 gram", "Tafelconfetti hartjes"]);
    expect(dupKey("Folieballon cijfer 5 goud 100 cm")).toBe(dupKey("Folieballon cijfer 7 zilver 100 cm"));
  });

  it("stijlwoord alleen is niet genoeg: het product moet over het artikel gaan", () => {
    const list = [item("Unicorn knuffel"), item("Unicorn tafelkleed"), item("Unicorn ballonnen set")];
    expect(pickBest(list, "unicorn ballonnen", 4, false, true, "ballonnen").map((p) => p.title)).toEqual(["Unicorn ballonnen set"]);
    expect(splitStyled("unicorn|ballonnen mix")).toEqual({ style: "unicorn", base: "ballonnen mix" });
    expect(splitStyled("ballonnen")).toEqual({ style: "", base: "ballonnen" });
  });
});
