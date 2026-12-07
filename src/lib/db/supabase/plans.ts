import crypto from "node:crypto";
import type { GeneratedTask, Plan, PlanDetail, PlanInput, PlanItem, PlanLine, PlanTask } from "@/lib/types";
import { planStats } from "@/lib/planner/insights";
import { ITEM_COLUMNS, PLAN_COLUMNS, TASK_COLUMNS, type Row, toColumns, toItem, toPlan, toTask } from "../mappers";
import type { NewTask, PlanAccess, PlanSummary, TaskPatch } from "../plans";
import { check, supabase } from "./client";

const now = () => new Date().toISOString();
const token = () => crypto.randomBytes(12).toString("base64url");

const itemRow = (planId: string, l: PlanLine, sort: number) => ({
  plan_id: planId, article_slug: l.articleSlug, name: l.name, category: l.category, qty: l.qty, qty_manual: l.qtyManual,
  unit: l.unit, status: l.status, done: l.done, priority: l.priority, note: l.note, source: l.source, sort,
});

async function touch(planId: string) {
  check(await supabase().from("plans").update({ updated_at: now() }).eq("id", planId), "planning bijwerken");
}

export async function createPlan(ownerId: string, input: PlanInput, lines: PlanLine[], tasks: GeneratedTask[], customCategories: string[] = []): Promise<Plan> {
  const db = supabase();
  const id = crypto.randomUUID();
  const ts = now();
  const row: Record<string, unknown> = {
    id, owner_id: ownerId, share_token: token(), edit_token: token(), party_slug: input.partyType, name: input.name,
    description: input.description, date: input.date, guests: input.guests, location: input.location, area_m2: input.areaM2,
    style: input.style, wishes: input.wishes, created_at: ts, updated_at: ts,
  };
  if (input.organizer) row.organizer = input.organizer;
  let res = await db.from("plans").insert(row).select().single();
  if (res.error && row.organizer !== undefined && /organizer/i.test(res.error.message)) {
    // Kolom "organizer" bestaat nog niet (migratie nog niet uitgevoerd): opslaan zonder naam
    delete row.organizer;
    res = await db.from("plans").insert(row).select().single();
  }
  const plan = check(res, "planning aanmaken") as Row;
  try {
    if (lines.length) check(await db.from("plan_items").insert(lines.map((l, i) => itemRow(id, l, i))), "artikelen opslaan");
    if (tasks.length)
      check(
        await db.from("plan_tasks").insert(tasks.map((t) => ({ plan_id: id, phase: t.phase, title: t.title, description: t.description, offset_days: t.offsetDays, source: "voorstel" }))),
        "taken opslaan",
      );
    if (customCategories.length) check(await db.from("plan_categories").upsert(customCategories.map((name) => ({ plan_id: id, name }))), "categorieën opslaan");
  } catch (e) {
    await db.from("plans").delete().eq("id", id); // geen halve planning achterlaten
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

async function planIdBy(column: "share_token" | "edit_token", value: string): Promise<string | null> {
  const r = check(await supabase().from("plans").select("id").eq(column, value).maybeSingle(), "link") as Row | null;
  return r ? (r.id as string) : null;
}

export async function getPlanByShareToken(t: string): Promise<PlanDetail | null> {
  const id = await planIdBy("share_token", t);
  return id ? getPlan(id) : null;
}

export async function getPlanByEditToken(t: string): Promise<PlanDetail | null> {
  const id = await planIdBy("edit_token", t);
  return id ? getPlan(id) : null;
}

export async function getPlanAccess(id: string): Promise<PlanAccess | null> {
  const r = check(await supabase().from("plans").select("owner_id, edit_token").eq("id", id).maybeSingle(), "toegang") as Row | null;
  return r ? { ownerId: r.owner_id as string, editToken: (r.edit_token as string | null) ?? null } : null;
}

export async function listPlansForOwner(ownerId: string): Promise<PlanSummary[]> {
  const db = supabase();
  const plans = (check(await db.from("plans").select("*").eq("owner_id", ownerId).order("created_at", { ascending: false }), "planningen") as Row[]).map(toPlan);
  if (!plans.length) return [];
  const ids = plans.map((p) => p.id);
  const [items, tasks] = await Promise.all([
    db.from("plan_items").select("plan_id, status, done").in("plan_id", ids),
    db.from("plan_tasks").select("plan_id, done").in("plan_id", ids),
  ]);
  const itemRows = check(items, "artikelen") as Row[];
  const taskRows = check(tasks, "taken") as Row[];
  return plans
    .map((plan) => {
      const tks = taskRows.filter((t) => t.plan_id === plan.id);
      return {
        plan,
        items: planStats(itemRows.filter((i) => i.plan_id === plan.id).map((i) => ({ status: i.status as PlanItem["status"], done: !!i.done }))),
        taskCount: tks.length,
        tasksDone: tks.filter((t) => t.done).length,
      };
    })
    .sort((a, b) => (a.plan.date ?? "9999").localeCompare(b.plan.date ?? "9999"));
}

/** Alle planningen (nieuwste eerst), voor de beheerpagina. */
export async function listAllPlans(limit: number): Promise<Plan[]> {
  const rows = check(await supabase().from("plans").select("*").order("created_at", { ascending: false }).limit(limit), "alle planningen") as Row[];
  return rows.map(toPlan);
}

export async function updatePlan(id: string, patch: Partial<PlanInput>): Promise<void> {
  const cols = toColumns(patch, PLAN_COLUMNS);
  if (!Object.keys(cols).length) return;
  check(await supabase().from("plans").update({ ...cols, updated_at: now() }).eq("id", id), "planning wijzigen");
}

export async function resetEditToken(id: string): Promise<string> {
  const t = token();
  check(await supabase().from("plans").update({ edit_token: t, updated_at: now() }).eq("id", id), "helperlink vernieuwen");
  return t;
}

export async function deletePlan(id: string): Promise<void> {
  check(await supabase().from("plans").delete().eq("id", id), "planning verwijderen");
}

export async function addItem(planId: string, line: PlanLine): Promise<{ item: PlanItem; merged: boolean }> {
  const db = supabase();
  if (line.articleSlug) {
    const existing = check(await db.from("plan_items").select("*").eq("plan_id", planId).eq("article_slug", line.articleSlug).limit(1).maybeSingle(), "artikel zoeken") as Row | null;
    if (existing) {
      const patch =
        existing.status === "niet_nodig" ? { status: line.status === "niet_nodig" ? "regelen" : line.status } : { qty: Number(existing.qty) + line.qty, qty_manual: true };
      const updated = check(await db.from("plan_items").update(patch).eq("id", existing.id as number).select().single(), "artikel bijwerken") as Row;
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
    const res = await db.from("plan_items").update(cols).eq("id", itemId).eq("plan_id", planId);
    // Database nog niet bijgewerkt voor "besteld" (pakket 12)? Dan blijft het artikel op "kopen" staan, zonder foutmelding.
    if (res.error?.code === "23514" && cols.status === "besteld") check(await db.from("plan_items").update({ ...cols, status: "kopen" }).eq("id", itemId).eq("plan_id", planId), "artikel wijzigen");
    else check(res, "artikel wijzigen");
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

export async function addTask(planId: string, t: NewTask): Promise<PlanTask> {
  const row = check(
    await supabase()
      .from("plan_tasks")
      .insert({ plan_id: planId, phase: t.phase, title: t.title, description: t.description ?? "", offset_days: t.offsetDays, assignee: t.assignee ?? "", source: "handmatig" })
      .select()
      .single(),
    "taak toevoegen",
  ) as Row;
  await touch(planId);
  return toTask(row);
}

export async function updateTask(planId: string, taskId: number, patch: TaskPatch): Promise<PlanTask | null> {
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

/**
 * Budget bij een planning (tabel plan_budgets, pakket 12).
 * Bestaat de tabel nog niet, dan geven we "undefined" terug: de site valt dan terug op opslag in de browser.
 */
export async function getBudget(planId: string): Promise<unknown | null | undefined> {
  const r = await supabase().from("plan_budgets").select("data").eq("plan_id", planId).maybeSingle();
  if (r.error) return undefined;
  return (r.data as { data: unknown } | null)?.data ?? null;
}

export async function setBudget(planId: string, data: unknown): Promise<boolean> {
  const r = await supabase().from("plan_budgets").upsert({ plan_id: planId, data, updated_at: new Date().toISOString() });
  return !r.error;
}
