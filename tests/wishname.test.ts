import { describe, expect, it } from "vitest";
import { nameFromUrl } from "@/lib/wishlist";

describe("naam uit een productlink", () => {
  it("raadt een nette naam bij bekende webshops", () => {
    expect(nameFromUrl("https://www.intertoys.nl/lego-city-brandweerauto-60321")).toBe("Lego city brandweerauto");
    expect(nameFromUrl("https://www.bol.com/nl/nl/p/smoby-keukentje-tefal/9300000123456789/")).toBe("Smoby keukentje tefal");
    expect(nameFromUrl("https://www.amazon.nl/Philips-Airfryer-XXL-HD9650-90/dp/B07D7YQXG4")).toBe("Philips Airfryer XXL");
    expect(nameFromUrl("https://www.hema.nl/kinderen/speelgoed/houten-treinset-12345.html")).toBe("Houten treinset");
  });
  it("geeft niets terug als er geen naam in zit", () => {
    expect(nameFromUrl("https://www.bol.com/")).toBeNull();
    expect(nameFromUrl("geen link")).toBeNull();
    expect(nameFromUrl("https://amzn.eu/d/4xYz9Ab")).toBeNull();
  });
});
