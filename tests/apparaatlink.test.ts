import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { makeDeviceToken, readDeviceToken } from "@/lib/deviceLink";

const id = "48174d22-d19d-4c5f-a328-1ad1eab188c0";
const now = Date.UTC(2026, 11, 12);

describe("apparaatlink", () => {
  it("maakt een ondertekende link die je terug kunt lezen", () => {
    const t = makeDeviceToken(id, 2, now, "geheim")!;
    expect(t.startsWith("v1.")).toBe(true);
    expect(readDeviceToken(t, now, "geheim")).toEqual({ ownerId: id, version: 2 });
  });
  it("is na 30 dagen verlopen", () => {
    const t = makeDeviceToken(id, 0, now, "geheim")!;
    expect(readDeviceToken(t, now + 29 * 86400_000, "geheim")).toEqual({ ownerId: id, version: 0 });
    expect(readDeviceToken(t, now + 31 * 86400_000, "geheim")).toEqual({ error: "verlopen" });
  });
  it("weigert aangepaste of vervalste links", () => {
    const t = makeDeviceToken(id, 0, now, "geheim")!;
    expect(readDeviceToken(t.replace(".0.", ".1."), now, "geheim")).toEqual({ error: "ongeldig" });
    expect(readDeviceToken(t, now, "ander-geheim")).toEqual({ error: "ongeldig" });
    expect(readDeviceToken(id, now, "geheim")).toEqual({ error: "ongeldig" });
  });
  it("zonder geheim geen link", () => {
    expect(makeDeviceToken(id, 0, now, null)).toBeNull();
  });
});
