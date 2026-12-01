import crypto from "node:crypto";
import type { GeneratedTask, Plan, PlanDetail, PlanInput, PlanItem, PlanLine, PlanTask } from "@/lib/types";
import { round2 } from "@/lib/planner/quantity";
import { ITEM_COLUMNS, PLAN_COLUMNS, TASK_COLUMNS, type Row, toColumns, toItem, toPlan, toTask } from "../mappers";
import type { PlanSummary } from "../plans";
import { check, supabase } from "./client";

const now = () => new Date().toISOString();

const itemRow = (planId: string, l: PlanLine, sort: number) => ({
  plan_id: planId, article_slug: l.articleSlug, name: l.name, category: l.category, qty: l.qty, unit: l.unit,
  acquisition: l.acquisition, unit_price: l.unitPrice, priority: l.priority, note: l.note, source: l.source, sort,
});

async function touch(planId: string) {
  check(await supabase().from("plans").update({ updated_at: now() }).eq("id", planId), "planning bijwerken");
}

export async function createPlan(ownerId: string, input: PlanInput, lines: PlanLine[], tasks: GeneratedTask[], customCategories: string[] = []): Promise<Plan> {
  const db = supabase();
  const id = crypto.randomUUID();
  const ts = now();
  const plan = check(
    await db
      .from("plans")
      .insert({
        id, owner_id: ownerId, share_token: crypto.randomBytes(12).toString("base64url"), party_slug: input.partyType, name: input.name,
        description: input.description, date: input.date, guests: input.guests, location: input.location, budget: input.budget,
        style: input.style, sourcing: input.sourcing, wishes: input.wishes, created_at: ts, updated_at: ts,
      })
      .select()
      .single(),
    "planning aanmaken",
  ) as Row;
  try {
    if (lines.length) check(await db.from("plan_items").insert(lines.map((l, i) => itemRow(id, l, i))), "artikelen opslaan");
    if (tasks.length)
      check(
        await db.from("plan_tasks").insert(tasks.map((t) => ({ plan_id: id, phase: t.phase, title: t.title, description: t.description, offset_days: t.offsetDays, source: "voorstel" }))),
        "taken opslaan",
      );
    if (customCategories.length) check(await db.from("plan_categories").upsert(customCategories.map((name) => ({ plan_id: id, name }))), "categorieën opslaan");
  } catch (e) {
    // Geen halve planning achterlaten
    await db.from("plans").delete().eq("id", id);
    throw e;
  }
  return toPlan(plan);
}

export async function getPlan(id: string): Promise<PlanDetail | null> {
  const db = supabase();
  const p = check(await db.from("plans").select("*").eq("id", id).maybeSingle(), "planning lezen") as Row | null;
  if (!p) return null;
  const [items, tasks, cats] = await Promise.all([
    db.from("plan_items").select("*").eq("plan_id", id).order("sort").order("id"),
    db.from("plan_tasks").select("*").eq("plan_id", id).order("offset_days").order("id"),
    db.from("plan_categories").select("name").eq("plan_id", id).order("name"),
  ]);
  return {
    plan: toPlan(p),
    items: (check(items, "artikelen lezen") as Row[]).map(toItem),
    tasks: (check(tasks, "taken lezen") as Row[]).map(toTask),
    customCategories: (check(cats, "categorieën lezen") as Row[]).map((c) => c.name as string),
  };
}

export async function getPlanByShareToken(token: string): Promise<PlanDetail | null> {
  const r = check(await supabase().from("plans").select("id").eq("share_token", token).maybeSingle(), "deellink") as Row | null;
  return r ? getPlan(r.id as string) : null;
}

export async function getPlanOwner(id: string): Promise<string | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const r = check(await supabase().from("plans").select("owner_id").eq("id", id).maybeSingle(), "eigenaar") as Row | null;
  return r ? (r.owner_id as string) : null;
}

export async function listPlansForOwner(ownerId: string): Promise<PlanSummary[]> {
  const db = supabase();
  const plans = (check(await db.from("plans").select("*").eq("owner_id", ownerId).order("created_at", { ascending: false }), "planningen") as Row[]).map(toPlan);
  if (!plans.length) return [];
  const ids = plans.map((p) => p.id);
  const [items, tasks] = await Promise.all([
    db.from("plan_items").select("plan_id, qty, unit_price, checked").in("plan_id", ids),
    db.from("plan_tasks").select("plan_id, done").in("plan_id", ids),
  ]);
  const itemRows = check(items, "artikelen") as Row[];
  const taskRows = check(tasks, "taken") as Row[];
  return plans
    .map((plan) => {
      const its = itemRows.filter((i) => i.plan_id === plan.id);
      const tks = taskRows.filter((t) => t.plan_id === plan.id);
      return {
        plan,
        estimated: round2(its.reduce((s, i) => s + Number(i.qty) * Number(i.unit_price), 0)),
        itemCount: its.length,
        itemsChecked: its.filter((i) => i.checked).length,
        taskCount: tks.length,
        tasksDone: tks.filter((t) => t.done).length,
      };
    })
    .sort((a, b) => (a.plan.date ?? "9999").localeCompare(b.plan.date ?? "9999"));
}

export async function updatePlan(id: string, patch: Partial<PlanInput>): Promise<void> {
  const cols = toColumns(patch, PLAN_COLUMNS);
  if (!Object.keys(cols).length) return;
  check(await supabase().from("plans").update({ ...cols, updated_at: now() }).eq("id", id), "planning wijzigen");
}

export async function deletePlan(id: string): Promise<void> {
  check(await supabase().from("plans").delete().eq("id", id), "planning verwijderen");
}

export async function addItem(planId: string, line: PlanLine): Promise<{ item: PlanItem; merged: boolean }> {
  const db = supabase();
  if (line.articleSlug) {
    const existing = check(await db.from("plan_items").select("*").eq("plan_id", planId).eq("article_slug", line.articleSlug).limit(1).maybeSingle(), "artikel zoeken") as Row | null;
    if (existing) {
      const updated = check(await db.from("plan_items").update({ qty: Number(existing.qty) + line.qty }).eq("id", existing.id as number).select().single(), "aantal ophogen") as Row;
      await touch(planId);
      return { item: toItem(updated), merged: true };
    }
  }
  const max = check(await db.from("plan_items").select("sort").eq("plan_id", planId).order("sort", { ascending: false }).limit(1).maybeSingle(), "volgorde") as Row | null;
  const row = check(await db.from("plan_items").insert(itemRow(planId, line, (max ? Number(max.sort) : 0) + 1)).select().single(), "artikel toevoegen") as Row;
  await touch(planId);
  return { item: toItem(row), merged: false };
}

export async function updateItem(planId: string, itemId: number, patch: Partial<PlanItem>): Promise<PlanItem | null> {
  const db = supabase();
  const cols = toColumns(patch, ITEM_COLUMNS);
  if (Object.keys(cols).length) {
    check(await db.from("plan_items").update(cols).eq("id", itemId).eq("plan_id", planId), "artikel wijzigen");
    await touch(planId);
  }
  const r = check(await db.from("plan_items").select("*").eq("id", itemId).eq("plan_id", planId).maybeSingle(), "artikel lezen") as Row | null;
  return r ? toItem(r) : null;
}

export async function deleteItem(planId: string, itemId: number): Promise<boolean> {
  const rows = check(await supabase().from("plan_items").delete().eq("id", itemId).eq("plan_id", planId).select("id"), "artikel verwijderen") as Row[];
  await touch(planId);
  return rows.length > 0;
}

export async function addTask(planId: string, t: { phase: PlanTask["phase"]; title: string; description?: string; offsetDays: number }): Promise<PlanTask> {
  const row = check(
    await supabase().from("plan_tasks").insert({ plan_id: planId, phase: t.phase, title: t.title, description: t.description ?? "", offset_days: t.offsetDays, source: "handmatig" }).select().single(),
    "taak toevoegen",
  ) as Row;
  await touch(planId);
  return toTask(row);
}

export async function updateTask(planId: string, taskId: number, patch: Partial<Pick<PlanTask, "done" | "title" | "description" | "offsetDays" | "phase">>): Promise<PlanTask | null> {
  const db = supabase();
  const cols = toColumns(patch, TASK_COLUMNS);
  if (Object.keys(cols).length) {
    check(await db.from("plan_tasks").update(cols).eq("id", taskId).eq("plan_id", planId), "taak wijzigen");
    await touch(planId);
  }
  const r = check(await db.from("plan_tasks").select("*").eq("id", taskId).eq("plan_id", planId).maybeSingle(), "taak lezen") as Row | null;
  return r ? toTask(r) : null;
}

export async function deleteTask(planId: string, taskId: number): Promise<boolean> {
  const rows = check(await supabase().from("plan_tasks").delete().eq("id", taskId).eq("plan_id", planId).select("id"), "taak verwijderen") as Row[];
  await touch(planId);
  return rows.length > 0;
}

export async function addCategory(planId: string, name: string): Promise<void> {
  check(await supabase().from("plan_categories").upsert({ plan_id: planId, name }), "categorie toevoegen");
  await touch(planId);
}
