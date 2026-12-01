import { beforeAll, describe, expect, it } from "vitest";
import { openDatabase, setDbForTests } from "@/lib/db/sqlite";
import { getDb } from "@/lib/db/sqlite";
import { getPartyType, listArticles, listCategories, listPartyTypes, listPartyTypesDetailed, productLinksByArticle } from "@/lib/db/catalog";
import { addItem, createPlan, deletePlan, getPlan, getPlanAccess, getPlanByEditToken, getPlanByShareToken, listPlansForOwner, resetEditToken, updateItem, updatePlan, updateTask } from "@/lib/db/plans";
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
  location: "binnen", areaM2: null, style: "tropical", wishes: "",
};

describe("database", () => {
  it("vult de catalogus vanuit de seed", async () => {
    expect((await listCategories()).length).toBe(12);
    expect((await listArticles()).length).toBeGreaterThan(80);
    expect((await listPartyTypes()).length).toBe(21);
    const k = (await getPartyType("kinderfeest"))!;
    expect(k.items.length).toBeGreaterThan(10);
    expect(k.tasks.length).toBeGreaterThan(0);
    expect(k.imageUrl).toMatch(/^https:\/\/images\.unsplash\.com\//);
    expect((await listPartyTypesDetailed()).every((p) => p.items.length > 0)).toBe(true);
  });

  it("leest productlinks uit de database (geen verzonnen links in de seed)", async () => {
    expect(await productLinksByArticle()).toEqual({});
    getDb().prepare("INSERT INTO product_links (article_slug, provider, label, url) VALUES ('lichtsnoer', 'bol', 'Test', 'https://www.bol.com/nl/nl/p/test/1/')").run();
    const links = await productLinksByArticle();
    expect(links.lichtsnoer[0]).toMatchObject({ provider: "bol", url: "https://www.bol.com/nl/nl/p/test/1/", affiliate: true });
  });

  it("bewaart, wijzigt en deelt een planning met statussen en helpers", async () => {
    const pt = (await getPartyType("kinderfeest"))!;
    const prop = generateProposal(input, pt, await listArticles());
    const plan = await createPlan("owner-1", input, prop.lines, prop.tasks, ["Eigen categorie"]);
    const d = (await getPlan(plan.id))!;
    expect(d.items.length).toBe(prop.lines.length);
    expect(d.tasks.length).toBe(prop.tasks.length);
    expect(d.customCategories).toEqual(["Eigen categorie"]);
    expect((await getPlanByShareToken(plan.shareToken))?.plan.id).toBe(plan.id);
    expect(plan.editToken).toBeTruthy();
    expect((await getPlanByEditToken(plan.editToken!))?.plan.id).toBe(plan.id);
    expect(await getPlanAccess(plan.id)).toEqual({ ownerId: "owner-1", editToken: plan.editToken });

    // dubbel artikel → samenvoegen
    const taart = d.items.find((i) => i.articleSlug === "taart")!;
    const r = await addItem(plan.id, { ...taart, qty: 1 });
    expect(r.merged).toBe(true);
    expect(r.item.qty).toBe(taart.qty + 1);

    // uitgeschakeld artikel opnieuw toevoegen zet hem weer aan
    const optional = d.items.find((i) => i.status === "niet_nodig")!;
    const again = await addItem(plan.id, { ...optional, status: "regelen" });
    expect(again.item.status).toBe("regelen");
    expect(again.item.qty).toBe(optional.qty);

    await updateItem(plan.id, taart.id, { status: "kopen", done: true });
    await updateTask(plan.id, d.tasks[0].id, { done: true, assignee: "Oma" });
    await updatePlan(plan.id, { date: "2027-04-01", guests: 12, areaM2: 40 });
    const after = (await getPlan(plan.id))!;
    expect(after.plan.date).toBe("2027-04-01");
    expect(after.plan.areaM2).toBe(40);
    expect(after.items.find((i) => i.id === taart.id)).toMatchObject({ status: "kopen", done: true });
    expect(after.tasks[0]).toMatchObject({ done: true, assignee: "Oma" });

    const list = await listPlansForOwner("owner-1");
    expect(list.length).toBe(1);
    expect(list[0].items.settled).toBeGreaterThanOrEqual(1);
    expect((await listPlansForOwner("someone-else")).length).toBe(0);

    const newToken = await resetEditToken(plan.id);
    expect(newToken).not.toBe(plan.editToken);
    expect(await getPlanByEditToken(plan.editToken!)).toBeNull();

    await deletePlan(plan.id);
    expect(await getPlan(plan.id)).toBeNull();
  });
});

describe("mappers voor Postgres-rijen (Supabase)", () => {
  it("leest jsonb-objecten, booleans en numerieke strings", () => {
    expect(j({ a: 1 }, {})).toEqual({ a: 1 });
    expect(j('{"a":1}', {})).toEqual({ a: 1 });
    expect(j(null, "x")).toBe("x");
    const item = toItem({ id: 5, plan_id: "p", article_slug: null, name: "x", category: "c", qty: "3", qty_manual: true, unit: "stuk", status: "huren", done: true, priority: "aanbevolen", note: null, source: "handmatig", sort: 0 });
    expect(item).toMatchObject({ qty: 3, qtyManual: true, status: "huren", done: true, note: "" });
    const plan = toPlan({ id: "p", share_token: "t", edit_token: "e", party_slug: null, name: "n", description: "", date: "2027-01-01", guests: 10, location: "binnen", area_m2: "55.5", style: "", wishes: "", created_at: "x", updated_at: "x" });
    expect(plan).toMatchObject({ date: "2027-01-01", areaM2: 55.5, editToken: "e" });
  });
});
