import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const read = (f: string) => fs.readFileSync(f, "utf8");
const INIT = read("supabase/migrations/20261201000001_init.sql");
const V2 = read("supabase/migrations/20261202000001_v2.sql");

async function columns(db: PGlite, table: string): Promise<string[]> {
  const r = await db.query<{ column_name: string }>("select column_name from information_schema.columns where table_name = $1 order by column_name", [table]);
  return r.rows.map((x) => x.column_name);
}

describe("Supabase-migraties", () => {
  it("nieuw schema is geldig, idempotent en bevat geen prijskolommen", async () => {
    const db = new PGlite();
    await db.exec(INIT);
    await db.exec(INIT);
    await db.exec(V2);
    await db.exec(V2);
    const tables = await db.query<{ n: number }>("select count(*)::int as n from information_schema.tables where table_schema='public'");
    expect(tables.rows[0].n).toBe(11);
    const all = [...(await columns(db, "articles")), ...(await columns(db, "plans")), ...(await columns(db, "plan_items"))];
    for (const c of ["buy_price", "rent_price", "price_status", "budget", "unit_price", "actual_cost", "budget_per_guest"]) expect(all).not.toContain(c);
    expect(await columns(db, "plan_items")).toEqual(expect.arrayContaining(["status", "done", "qty_manual"]));
    expect(await columns(db, "plan_tasks")).toContain("assignee");
    expect(await columns(db, "product_links")).toEqual(expect.arrayContaining(["provider", "url", "affiliate"]));
  });

  it("upgrade van versie 1 behoudt planningen en zet kopen/huren om naar status", async () => {
    const db = new PGlite();
    await db.exec(read("tests/fixtures/v1-init.sql"));
    await db.exec(`
      insert into plans (id, owner_id, share_token, name, guests, location, budget, sourcing) values ('11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222','tok','Test',10,'binnen',500,'mix');
      insert into plan_items (plan_id, name, category, qty, unit, acquisition, unit_price, priority, source, checked)
        values ('11111111-1111-1111-1111-111111111111','Tent','tenten',1,'stuk','huren',75,'essentieel','voorstel',true),
               ('11111111-1111-1111-1111-111111111111','Playlist','geluid',1,'stuk','zelf',0,'aanbevolen','voorstel',false);
    `);
    await db.exec(V2);
    const items = await db.query<{ name: string; status: string; done: boolean }>("select name, status, done from plan_items order by name");
    expect(items.rows).toEqual([
      { name: "Playlist", status: "in_bezit", done: false },
      { name: "Tent", status: "huren", done: true },
    ]);
    const plan = await db.query<{ edit_token: string | null }>("select edit_token from plans");
    expect(plan.rows[0].edit_token).toBeTruthy();
    expect(await columns(db, "plans")).not.toContain("budget");
  });
});
