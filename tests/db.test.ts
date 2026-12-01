import { beforeAll, describe, expect, it } from "vitest";
import { openDatabase, setDbForTests } from "@/lib/db";
import { getPartyType, listArticles, listCategories, listPartyTypes } from "@/lib/db/catalog";
import { addItem, createPlan, deletePlan, getPlan, getPlanByShareToken, listPlansForOwner, updateItem, updatePlan, updateTask } from "@/lib/db/plans";
import { generateProposal } from "@/lib/planner/generate";
import type { PlanInput } from "@/lib/types";

beforeAll(() => setDbForTests(openDatabase(":memory:")));

const input: PlanInput = {
  partyType: "kinderfeest", name: "Feest van Sam", description: "", date: "2027-03-14", guests: 10,
  location: "binnen", budget: 200, style: "Dino's", sourcing: "kopen", wishes: "",
};

describe("database", () => {
  it("vult de catalogus vanuit de seed", () => {
    expect(listCategories().length).toBe(12);
    expect(listArticles().length).toBeGreaterThan(80);
    expect(listPartyTypes().length).toBe(10);
    const k = getPartyType("kinderfeest")!;
    expect(k.items.length).toBeGreaterThan(10);
    expect(k.tasks.length).toBeGreaterThan(0);
  });

  it("bewaart, wijzigt en deelt een planning", () => {
    const pt = getPartyType("kinderfeest")!;
    const prop = generateProposal(input, pt, listArticles());
    const plan = createPlan("owner-1", input, prop.lines, prop.tasks, ["Eigen categorie"]);
    const d = getPlan(plan.id)!;
    expect(d.items.length).toBe(prop.lines.length);
    expect(d.tasks.length).toBe(prop.tasks.length);
    expect(d.customCategories).toEqual(["Eigen categorie"]);
    expect(getPlanByShareToken(plan.shareToken)?.plan.id).toBe(plan.id);

    // dubbel artikel → samenvoegen
    const taart = d.items.find((i) => i.articleSlug === "taart")!;
    const r = addItem(plan.id, { ...taart, qty: 1 });
    expect(r.merged).toBe(true);
    expect(r.item.qty).toBe(taart.qty + 1);

    updateItem(plan.id, taart.id, { checked: true, actualCost: 29.5 });
    updateTask(plan.id, d.tasks[0].id, { done: true });
    updatePlan(plan.id, { date: "2027-04-01", guests: 12 });
    const after = getPlan(plan.id)!;
    expect(after.plan.date).toBe("2027-04-01");
    expect(after.items.find((i) => i.id === taart.id)!.checked).toBe(true);
    expect(after.items.find((i) => i.id === taart.id)!.actualCost).toBe(29.5);
    expect(after.tasks[0].done).toBe(true);

    const list = listPlansForOwner("owner-1");
    expect(list.length).toBe(1);
    expect(list[0].itemsChecked).toBe(1);
    expect(listPlansForOwner("someone-else").length).toBe(0);

    deletePlan(plan.id);
    expect(getPlan(plan.id)).toBeNull();
  });
});
