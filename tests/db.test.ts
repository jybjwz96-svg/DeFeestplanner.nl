import { beforeAll, describe, expect, it } from "vitest";
import { openDatabase, setDbForTests } from "@/lib/db/sqlite";
import { getPartyType, listArticles, listCategories, listPartyTypes, listPartyTypesDetailed } from "@/lib/db/catalog";
import { addItem, createPlan, deletePlan, getPlan, getPlanByShareToken, listPlansForOwner, updateItem, updatePlan, updateTask } from "@/lib/db/plans";
import { j, toItem, toPlan } from "@/lib/db/mappers";
import { generateProposal } from "@/lib/planner/generate";
import type { PlanInput } from "@/lib/types";

// Tests draaien tegen de SQLite-opslag (in het geheugen)
beforeAll(() => {
  delete process.env.SUPABASE_URL;
  setDbForTests(openDatabase(":memory:"));
});

const input: PlanInput = {
  partyType: "kinderfeest", name: "Feest van Sam", description: "", date: "2027-03-14", guests: 10,
  location: "binnen", budget: 200, style: "Dino's", sourcing: "kopen", wishes: "",
};

describe("database", () => {
  it("vult de catalogus vanuit de seed", async () => {
    expect((await listCategories()).length).toBe(12);
    expect((await listArticles()).length).toBeGreaterThan(80);
    expect((await listPartyTypes()).length).toBe(10);
    const k = (await getPartyType("kinderfeest"))!;
    expect(k.items.length).toBeGreaterThan(10);
    expect(k.tasks.length).toBeGreaterThan(0);
    expect((await listPartyTypesDetailed()).every((p) => p.items.length > 0)).toBe(true);
  });

  it("bewaart, wijzigt en deelt een planning", async () => {
    const pt = (await getPartyType("kinderfeest"))!;
    const prop = generateProposal(input, pt, await listArticles());
    const plan = await createPlan("owner-1", input, prop.lines, prop.tasks, ["Eigen categorie"]);
    const d = (await getPlan(plan.id))!;
    expect(d.items.length).toBe(prop.lines.length);
    expect(d.tasks.length).toBe(prop.tasks.length);
    expect(d.customCategories).toEqual(["Eigen categorie"]);
    expect((await getPlanByShareToken(plan.shareToken))?.plan.id).toBe(plan.id);

    // dubbel artikel → samenvoegen
    const taart = d.items.find((i) => i.articleSlug === "taart")!;
    const r = await addItem(plan.id, { ...taart, qty: 1 });
    expect(r.merged).toBe(true);
    expect(r.item.qty).toBe(taart.qty + 1);

    await updateItem(plan.id, taart.id, { checked: true, actualCost: 29.5 });
    await updateTask(plan.id, d.tasks[0].id, { done: true });
    await updatePlan(plan.id, { date: "2027-04-01", guests: 12 });
    const after = (await getPlan(plan.id))!;
    expect(after.plan.date).toBe("2027-04-01");
    expect(after.items.find((i) => i.id === taart.id)!.checked).toBe(true);
    expect(after.items.find((i) => i.id === taart.id)!.actualCost).toBe(29.5);
    expect(after.tasks[0].done).toBe(true);

    const list = await listPlansForOwner("owner-1");
    expect(list.length).toBe(1);
    expect(list[0].itemsChecked).toBe(1);
    expect((await listPlansForOwner("someone-else")).length).toBe(0);

    await deletePlan(plan.id);
    expect(await getPlan(plan.id)).toBeNull();
  });
});

describe("mappers voor Postgres-rijen (Supabase)", () => {
  it("leest jsonb-objecten, booleans en numerieke strings", () => {
    expect(j({ a: 1 }, {})).toEqual({ a: 1 });
    expect(j('{"a":1}', {})).toEqual({ a: 1 });
    expect(j(null, "x")).toBe("x");
    const item = toItem({ id: 5, plan_id: "p", article_slug: null, name: "x", category: "c", qty: "3", unit: "stuk", acquisition: "kopen", unit_price: "2.5", actual_cost: null, priority: "aanbevolen", note: null, source: "handmatig", checked: true, sort: 0 });
    expect(item.qty).toBe(3);
    expect(item.unitPrice).toBe(2.5);
    expect(item.checked).toBe(true);
    expect(item.note).toBe("");
    const plan = toPlan({ id: "p", share_token: "t", party_slug: null, name: "n", description: "", date: "2027-01-01", guests: 10, location: "binnen", budget: 100, style: "", sourcing: "mix", wishes: "", created_at: "2026-12-01T10:00:00+00:00", updated_at: "2026-12-01T10:00:00+00:00" });
    expect(plan.date).toBe("2027-01-01");
    expect(plan.budget).toBe(100);
  });
});
