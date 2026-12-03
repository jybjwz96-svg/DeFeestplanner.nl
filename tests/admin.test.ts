import { beforeAll, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";

vi.mock("server-only", () => ({}));
import { adminEnabled, checkPassword, makeSessionValue, verifySessionValue } from "@/lib/admin";
import { openDatabase, setDbForTests } from "@/lib/db/sqlite";
import { createPlan, getPlan, listAllPlans } from "@/lib/db/plans";
import { planInputSchema } from "@/lib/validation";
import type { PlanInput } from "@/lib/types";

describe("beheer-inlog", () => {
  it("staat uit zonder (lang genoeg) wachtwoord", () => {
    delete process.env.ADMIN_PASSWORD;
    expect(adminEnabled()).toBe(false);
    expect(checkPassword("")).toBe(false);
    process.env.ADMIN_PASSWORD = "kort";
    expect(adminEnabled()).toBe(false);
    expect(checkPassword("kort")).toBe(false);
  });

  it("controleert wachtwoord en ondertekende cookie", () => {
    process.env.ADMIN_PASSWORD = "een-lang-geheim-wachtwoord";
    expect(checkPassword("een-lang-geheim-wachtwoord")).toBe(true);
    expect(checkPassword("fout")).toBe(false);
    const now = Date.now();
    const v = makeSessionValue(now);
    expect(verifySessionValue(v, now)).toBe(true);
    expect(verifySessionValue(v.replace(/.$/, (c) => (c === "A" ? "B" : "A")), now)).toBe(false);
    expect(verifySessionValue(`${Math.floor(now / 1000) + 99999999}.${v.split(".")[1]}`, now)).toBe(false);
    expect(verifySessionValue(v, now + 8 * 24 * 3600 * 1000)).toBe(false); // verlopen na 7 dagen
    expect(verifySessionValue(undefined, now)).toBe(false);
    process.env.ADMIN_PASSWORD = "een-ander-lang-wachtwoord";
    expect(verifySessionValue(v, now)).toBe(false); // nieuw wachtwoord = opnieuw inloggen
  });
});

describe("naam van de organisator", () => {
  beforeAll(() => {
    delete process.env.SUPABASE_URL;
    setDbForTests(openDatabase(":memory:"));
  });

  const input: PlanInput = { partyType: "kinderfeest", name: "Feest van Sam", description: "", date: "2027-03-14", guests: 10, location: "binnen", areaM2: null, style: "", wishes: "" };

  it("is optioneel en wordt bewaard en getoond in het beheeroverzicht", async () => {
    expect(planInputSchema.parse(input).organizer).toBe("");
    expect(planInputSchema.safeParse({ ...input, organizer: "x".repeat(61) }).success).toBe(false);
    const a = await createPlan("11111111-1111-1111-1111-111111111111", planInputSchema.parse({ ...input, organizer: "  Sanne " }), [], []);
    const b = await createPlan("22222222-2222-2222-2222-222222222222", { ...input, name: "Zonder naam" }, [], []);
    expect((await getPlan(a.id))!.plan.organizer).toBe("Sanne");
    const all = await listAllPlans();
    expect(all.map((p) => p.id)).toEqual(expect.arrayContaining([a.id, b.id]));
    expect(all.find((p) => p.id === b.id)!.organizer).toBe("");
  });

  it("Supabase-migratie voegt de kolom idempotent toe", async () => {
    const db = new PGlite();
    await db.exec(fs.readFileSync("supabase/migrations/20261201000001_init.sql", "utf8"));
    const sql = fs.readFileSync("supabase/migrations/20261204000001_organisator.sql", "utf8");
    await db.exec(sql);
    await db.exec(sql);
    const r = await db.query<{ column_name: string }>("select column_name from information_schema.columns where table_name = 'plans' and column_name = 'organizer'");
    expect(r.rows.length).toBe(1);
  });
});
