import { describe, expect, it, beforeEach } from "vitest";
import { rateLimit, resetRateLimits, clientIp } from "@/lib/rateLimit";

const req = (ip: string) => new Request("http://x/api", { method: "POST", headers: { "x-nf-client-connection-ip": ip } });

describe("rateLimit", () => {
  beforeEach(() => resetRateLimits());
  it("laat tot de grens door en blokkeert daarna met 429", () => {
    for (let i = 0; i < 3; i++) rateLimit(req("1.1.1.1"), "t", 3, 60_000, 1000);
    expect(() => rateLimit(req("1.1.1.1"), "t", 3, 60_000, 1000)).toThrow(/rustig aan/);
    try { rateLimit(req("1.1.1.1"), "t", 3, 60_000, 1000); } catch (e) { expect((e as { status: number }).status).toBe(429); }
  });
  it("telt per bezoeker en per soort apart", () => {
    for (let i = 0; i < 3; i++) rateLimit(req("1.1.1.1"), "t", 3, 60_000, 1000);
    expect(() => rateLimit(req("2.2.2.2"), "t", 3, 60_000, 1000)).not.toThrow();
    expect(() => rateLimit(req("1.1.1.1"), "ander", 3, 60_000, 1000)).not.toThrow();
  });
  it("na het tijdvak mag het weer", () => {
    for (let i = 0; i < 3; i++) rateLimit(req("1.1.1.1"), "t", 3, 60_000, 1000);
    expect(() => rateLimit(req("1.1.1.1"), "t", 3, 60_000, 62_000)).not.toThrow();
  });
  it("leest het IP uit de Netlify-header of x-forwarded-for", () => {
    expect(clientIp(req("9.9.9.9"))).toBe("9.9.9.9");
    expect(clientIp(new Request("http://x", { headers: { "x-forwarded-for": "5.5.5.5, 6.6.6.6" } }))).toBe("5.5.5.5");
  });
});
