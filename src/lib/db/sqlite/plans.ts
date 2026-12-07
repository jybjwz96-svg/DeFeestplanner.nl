import crypto from "node:crypto";
import type { GeneratedTask, Plan, PlanDetail, PlanInput, PlanItem, PlanLine, PlanTask } from "@/lib/types";
import { planStats } from "@/lib/planner/insights";
import { ITEM_COLUMNS, PLAN_COLUMNS, TASK_COLUMNS, type Row, toColumns, toItem, toPlan, toTask } from "../mappers";
import type { NewTask, PlanAccess, PlanSummary, TaskPatch } from "../plans";
import { getDb, transaction } from "./index";

const now = () => new Date().toISOString();
const token = () => crypto.randomBytes(12).toString("base64url");
const sqlVal = (v: unknown) => (typeof v === "boolean" ? (v ? 1 : 0) : (v as string | number | null));

function insertItem(planId: string, l: PlanLine, sort: number) {
  return getDb()
    .prepare(
      `INSERT INTO plan_items (plan_id, article_slug, name, category, qty, qty_manual, unit, status, done, priority, note, source, sort)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(planId, l.articleSlug, l.name, l.category, l.qty, l.qtyManual ? 1 : 0, l.unit, l.status, l.done ? 1 : 0, l.priority, l.note, l.source, sort);
}

export function createPlan(ownerId: string, input: PlanInput, lines: PlanLine[], tasks: GeneratedTask[], customCategories: string[] = []): Plan {
  const db = getDb();
  const id = crypto.randomUUID();
  const ts = now();
  transaction(db, () => {
    db.prepare(
      `INSERT INTO plans (id, owner_id, share_token, edit_token, party_slug, name, description, date, guests, location, area_m2, style, wishes, organizer, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(id, ownerId, token(), token(), input.partyType, input.name, input.description, input.date, input.guests, input.location, input.areaM2, input.style, input.wishes, input.organizer ?? "", ts, ts);
    lines.forEach((l, i) => insertItem(id, l, i));
    const tIns = db.prepare("INSERT INTO plan_tasks (plan_id, phase, title, description, offset_days, source) VALUES (?, ?, ?, ?, ?, 'voorstel')");
    for (const t of tasks) tIns.run(id, t.phase, t.title, t.description, t.offsetDays);
    const cIns = db.prepare("INSERT OR IGNORE INTO plan_categories (plan_id, name) VALUES (?, ?)");
    for (const c of customCategories) cIns.run(id, c);
  });
  return getPlan(id)!.plan;
}

export function getPlan(id: string): PlanDetail | null {
  const db = getDb();
  const r = db.prepare("SELECT * FROM plans WHERE id = ?").get(id) as Row | undefined;
  if (!r) return null;
  return {
    plan: toPlan(r),
    items: (db.prepare("SELECT * FROM plan_items WHERE plan_id = ? ORDER BY sort, id").all(id) as Row[]).map(toItem),
    tasks: (db.prepare("SELECT * FROM plan_tasks WHERE plan_id = ? ORDER BY offset_days, id").all(id) as Row[]).map(toTask),
    customCategories: (db.prepare("SELECT name FROM plan_categories WHERE plan_id = ? ORDER BY name").all(id) as Row[]).map((c) => c.name as string),
  };
}

function planIdBy(column: "share_token" | "edit_token", value: string): string | null {
  const r = getDb().prepare(`SELECT id FROM plans WHERE ${column} = ?`).get(value) as Row | undefined;
  return r ? (r.id as string) : null;
}

export function getPlanByShareToken(t: string): PlanDetail | null {
  const id = planIdBy("share_token", t);
  return id ? getPlan(id) : null;
}

export function getPlanByEditToken(t: string): PlanDetail | null {
  const id = planIdBy("edit_token", t);
  return id ? getPlan(id) : null;
}

export function getPlanAccess(id: string): PlanAccess | null {
  const r = getDb().prepare("SELECT owner_id, edit_token FROM plans WHERE id = ?").get(id) as Row | undefined;
  return r ? { ownerId: r.owner_id as string, editToken: (r.edit_token as string | null) ?? null } : null;
}

export function listPlansForOwner(ownerId: string): PlanSummary[] {
  const db = getDb();
  const plans = (db.prepare("SELECT * FROM plans WHERE owner_id = ? ORDER BY COALESCE(date, '9999'), created_at DESC").all(ownerId) as Row[]).map(toPlan);
  return plans.map((plan) => {
    const items = db.prepare("SELECT status, done FROM plan_items WHERE plan_id = ?").all(plan.id) as Row[];
    const tasks = db.prepare("SELECT done FROM plan_tasks WHERE plan_id = ?").all(plan.id) as Row[];
    const stats = planStats(items.map((i) => ({ status: i.status as PlanItem["status"], done: !!i.done })));
    return { plan, items: stats, taskCount: tasks.length, tasksDone: tasks.filter((t) => !!t.done).length };
  });
}

/** Alle planningen (nieuwste eerst), voor de beheerpagina. */
export function listAllPlans(limit: number): Plan[] {
  return (getDb().prepare("SELECT * FROM plans ORDER BY created_at DESC LIMIT ?").all(limit) as Row[]).map(toPlan);
}

export function updatePlan(id: string, patch: Partial<PlanInput>): void {
  const cols = toColumns(patch, PLAN_COLUMNS);
  const keys = Object.keys(cols);
  if (!keys.length) return;
  getDb()
    .prepare(`UPDATE plans SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = ? WHERE id = ?`)
    .run(...keys.map((k) => sqlVal(cols[k])), now(), id);
}

export function resetEditToken(id: string): string {
  const t = token();
  getDb().prepare("UPDATE plans SET edit_token = ?, updated_at = ? WHERE id = ?").run(t, now(), id);
  return t;
}

export function deletePlan(id: string): void {
  getDb().prepare("DELETE FROM plans WHERE id = ?").run(id);
}

function touch(planId: string) {
  getDb().prepare("UPDATE plans SET updated_at = ? WHERE id = ?").run(now(), planId);
}

/** Voeg een artikel toe; hetzelfde catalogusartikel wordt samengevoegd in plaats van dubbel opgenomen. */
export function addItem(planId: string, line: PlanLine): { item: PlanItem; merged: boolean } {
  const db = getDb();
  if (line.articleSlug) {
    const existing = db.prepare("SELECT * FROM plan_items WHERE plan_id = ? AND article_slug = ?").get(planId, line.articleSlug) as Row | undefined;
    if (existing) {
      // Stond hij op "niet nodig"? Dan weer aanzetten in plaats van optellen.
      if (existing.status === "niet_nodig") db.prepare("UPDATE plan_items SET status = ? WHERE id = ?").run(line.status === "niet_nodig" ? "regelen" : line.status, existing.id as number);
      else db.prepare("UPDATE plan_items SET qty = qty + ?, qty_manual = 1 WHERE id = ?").run(line.qty, existing.id as number);
      touch(planId);
      return { item: toItem(db.prepare("SELECT * FROM plan_items WHERE id = ?").get(existing.id as number) as Row), merged: true };
    }
  }
  const max = db.prepare("SELECT COALESCE(MAX(sort), 0) AS m FROM plan_items WHERE plan_id = ?").get(planId) as Row;
  const res = insertItem(planId, line, (max.m as number) + 1);
  touch(planId);
  return { item: toItem(db.prepare("SELECT * FROM plan_items WHERE id = ?").get(res.lastInsertRowid) as Row), merged: false };
}

export function updateItem(planId: string, itemId: number, patch: Partial<PlanItem>): PlanItem | null {
  const cols = toColumns(patch, ITEM_COLUMNS);
  const keys = Object.keys(cols);
  const db = getDb();
  if (keys.length) {
    db.prepare(`UPDATE plan_items SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ? AND plan_id = ?`).run(...keys.map((k) => sqlVal(cols[k])), itemId, planId);
    touch(planId);
  }
  const r = db.prepare("SELECT * FROM plan_items WHERE id = ? AND plan_id = ?").get(itemId, planId) as Row | undefined;
  return r ? toItem(r) : null;
}

export function deleteItem(planId: string, itemId: number): boolean {
  const res = getDb().prepare("DELETE FROM plan_items WHERE id = ? AND plan_id = ?").run(itemId, planId);
  touch(planId);
  return res.changes > 0;
}

export function addTask(planId: string, t: NewTask): PlanTask {
  const db = getDb();
  const res = db
    .prepare("INSERT INTO plan_tasks (plan_id, phase, title, description, offset_days, assignee, source) VALUES (?, ?, ?, ?, ?, ?, 'handmatig')")
    .run(planId, t.phase, t.title, t.description ?? "", t.offsetDays, t.assignee ?? "");
  touch(planId);
  return toTask(db.prepare("SELECT * FROM plan_tasks WHERE id = ?").get(res.lastInsertRowid) as Row);
}

export function updateTask(planId: string, taskId: number, patch: TaskPatch): PlanTask | null {
  const cols = toColumns(patch, TASK_COLUMNS);
  const keys = Object.keys(cols);
  const db = getDb();
  if (keys.length) {
    db.prepare(`UPDATE plan_tasks SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ? AND plan_id = ?`).run(...keys.map((k) => sqlVal(cols[k])), taskId, planId);
    touch(planId);
  }
  const r = db.prepare("SELECT * FROM plan_tasks WHERE id = ? AND plan_id = ?").get(taskId, planId) as Row | undefined;
  return r ? toTask(r) : null;
}

export function deleteTask(planId: string, taskId: number): boolean {
  const res = getDb().prepare("DELETE FROM plan_tasks WHERE id = ? AND plan_id = ?").run(taskId, planId);
  touch(planId);
  return res.changes > 0;
}

export function addCategory(planId: string, name: string): void {
  getDb().prepare("INSERT OR IGNORE INTO plan_categories (plan_id, name) VALUES (?, ?)").run(planId, name);
  touch(planId);
}

/** Budget bij een planning (pakket 12). */
export function getBudget(planId: string): unknown | null | undefined {
  const r = getDb().prepare("SELECT data FROM plan_budgets WHERE plan_id = ?").get(planId) as { data: string } | undefined;
  if (!r) return null;
  try {
    return JSON.parse(r.data);
  } catch {
    return null;
  }
}

export function setBudget(planId: string, data: unknown): boolean {
  getDb()
    .prepare("INSERT INTO plan_budgets (plan_id, data, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(plan_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at")
    .run(planId, JSON.stringify(data));
  return true;
}
