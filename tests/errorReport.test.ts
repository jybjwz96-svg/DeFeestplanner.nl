import { describe, expect, it } from "vitest";
import { browserFamily, cleanPage, errorKey, isNoise, normalizeEntry, scrub } from "@/lib/errorReport";

describe("foutmelder", () => {
  it("haalt zoekparameters en sleutels uit de pagina", () => {
    expect(cleanPage("/planning/abc?sleutel=geheim#x")).toBe("/planning/abc");
    expect(cleanPage("/feest/AbCdEfGhIjKlMnOpQrStUvWxYz12")).toBe("/feest/[sleutel]");
  });
  it("haalt e-mailadressen en lange nummers weg", () => {
    expect(scrub("fout bij jan@voorbeeld.nl 0612345678")).toBe("fout bij [e-mail] [nummer]");
  });
  it("bewaart alleen het soort browser", () => {
    expect(browserFamily("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1")).toBe("Safari · iPhone/iPad");
    expect(browserFamily("Mozilla/5.0 (Linux; Android 14) Chrome/130.0 Mobile Safari/537.36")).toBe("Chrome · Android");
  });
  it("negeert ruis van extensies", () => {
    expect(isNoise("Script error.", "")).toBe(true);
    expect(isNoise("x is undefined", "at chrome-extension://abc/x.js")).toBe(true);
    expect(isNoise("x is undefined", "at /_next/static/chunks/a.js")).toBe(false);
    expect(normalizeEntry({ message: "" }, "")).toBeNull();
  });
  it("telt dezelfde fout op dezelfde soort pagina als één", () => {
    const a = errorKey({ source: "browser", message: "kapot", page: "/planning/1234abcd5678" });
    const b = errorKey({ source: "browser", message: "kapot", page: "/planning/9999zzzz0000" });
    expect(a).toBe(b);
    expect(errorKey({ source: "browser", message: "anders", page: "/" })).not.toBe(a);
  });
});
