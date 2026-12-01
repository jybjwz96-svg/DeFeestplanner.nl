import { it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
it("migratie is geldige Postgres en idempotent", async () => {
  const db = new PGlite();
  const sql = fs.readFileSync("supabase/migrations/20261201000001_init.sql", "utf8");
  await db.exec(sql);
  await db.exec(sql);
  const r = await db.query("select count(*)::int as n from information_schema.tables where table_schema='public'");
  expect((r.rows[0] as { n: number }).n).toBe(10);
});
