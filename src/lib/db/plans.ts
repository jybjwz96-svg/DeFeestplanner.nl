import crypto from "node:crypto";
import type { GeneratedTask, Plan, PlanDetail, PlanInput, PlanItem, PlanLine, PlanTask } from "@/lib/types";
import { getDb, transaction } from "./index";
import { round2 } from "@/lib/planner/quantity";

type Row = Record<string, unknown>;

function toPlan(r: Row): Plan {
  return {
    id: r.id as string,
    shareToken: r.share_token as string,
    partyType: (r.party_slug as string | null) ?? null,
    name: r.name as string,
    description: r.description as string,
    date: (r.date as string | null) ?? null,
    guests: r.guests as number,
    location: r.location as Plan["location"],
    budget: r.budget as number,
    style: r.style as string,
    sourcing: r.sourcing as Plan["sourcing"],
    wishes: r.wishes as string,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  };
}

function toItem(r: Row): PlanItem {
  return {
    id: r.id as number,
    planId: r.plan_id as string,
    articleSlug: (r.article_slug as string | null) ?? null,
    name: r.name as string,
    category: r.category as string,
    qty: r.qty as number,
    unit: r.unit as PlanItem["unit"],
    acquisition: r.acquisition as PlanItem["acquisition"],
    unitPrice: r.unit_price as number,
    actualCost: (r.actual_cost as number | null) ?? null,
    priority: r.priority as PlanItem["priority"],
    note: r.note as string,
    source: r.source as PlanItem["source"],
    checked: !!r.checked,
    sort: r.sort as number,
  };
}

function toTask(r: Row): PlanTask {
  return {
    id: r.id as number,
    planId: r.plan_id as string,
    phase: r.phase as PlanTask["phase"],
    title: r.title as string,
    description: r.description as string,
    offsetDays: r.offset_days as number,
    done: !!r.done,
    source: r.source as PlanTask["source"],
  };
}

const now = () => new Date().toISOString();

export function createPlan(
  ownerId: string,
  input: PlanInput,
  lines: PlanLine[],
  tasks: GeneratedTask[],
  customCategories: string[] = [],
): Plan {
  const db = getDb();
  const id = crypto.randomUUID();
  const shareToken = crypto.randomBytes(12).toString("base64url");
  const ts = now();
  transaction(db, () => {
    db.prepare(
      `INSERT INTO plans (id, owner_id, share_token, party_slug, name, description, date, guests, location, budget, style, sourcing, wishes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(id, ownerId, shareToken, input.partyType, input.name, input.description, input.date, input.guests, input.location, input.budget, input.style, input.sourcing, input.wishes, ts, ts);
    const ins = insertItemStmt();
    lines.forEach((l, i) => ins.run(id, l.articleSlug, l.name, l.category, l.qty, l.unit, l.acquisition, l.unitPrice, l.priority, l.note, l.source, i));
    const tIns = db.prepare("INSERT INTO plan_tasks (plan_id, phase, title, description, offset_days, source) VALUES (?, ?, ?, ?, ?, 'voorstel')");
    for (const t of tasks) tIns.run(id, t.phase, t.title, t.description, t.offsetDays);
    const cIns = db.prepare("INSERT OR IGNORE INTO plan_categories (plan_id, name) VALUES (?, ?)");
    for (const c of customCategories) cIns.run(id, c);
  });
  return getPlan(id)!.plan;
}

function insertItemStmt() {
  return getDb().prepare(
    `INSERT INTO plan_items (plan_id, article_slug, name, category, qty, unit, acquisition, unit_price, priority, note, source, sort)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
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

export function getPlanByShareToken(token: string): PlanDetail | null {
  const r = getDb().prepare("SELECT id FROM plans WHERE share_token = ?").get(token) as Row | undefined;
  return r ? getPlan(r.id as string) : null;
}

export function getPlanOwner(id: string): string | null {
  const r = getDb().prepare("SELECT owner_id FROM plans WHERE id = ?").get(id) as Row | undefined;
  return r ? (r.owner_id as string) : null;
}

export interface PlanSummary {
  plan: Plan;
  estimated: number;
  itemCount: number;
  itemsChecked: number;
  taskCount: number;
  tasksDone: number;
}

export function listPlansForOwner(ownerId: string): PlanSummary[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.*,
        (SELECT COALESCE(SUM(qty * unit_price), 0) FROM plan_items WHERE plan_id = p.id) AS estimated,
        (SELECT COUNT(*) FROM plan_items WHERE plan_id = p.id) AS item_count,
        (SELECT COUNT(*) FROM plan_items WHERE plan_id = p.id AND checked = 1) AS items_checked,
        (SELECT COUNT(*) FROM plan_tasks WHERE plan_id = p.id) AS task_count,
        (SELECT COUNT(*) FROM plan_tasks WHERE plan_id = p.id AND done = 1) AS tasks_done
       FROM plans p WHERE owner_id = ? ORDER BY COALESCE(p.date, '9999'), p.created_at DESC`,
    )
    .all(ownerId) as Row[];
  return rows.map((r) => ({
    plan: toPlan(r),
    estimated: round2(r.estimated as number),
    itemCount: r.item_count as number,
    itemsChecked: r.items_checked as number,
    taskCount: r.task_count as number,
    tasksDone: r.tasks_done as number,
  }));
}

const PLAN_FIELDS: Record<string, string> = {
  name: "name",
  description: "description",
  date: "date",
  guests: "guests",
  location: "location",
  budget: "budget",
  style: "style",
  sourcing: "sourcing",
  wishes: "wishes",
};

export function updatePlan(id: string, patch: Partial<PlanInput>): void {
  const sets: string[] = [];
  const vals: (string | number | null)[] = [];
  for (const [k, col] of Object.entries(PLAN_FIELDS)) {
    if (k in patch) {
      sets.push(`${col} = ?`);
      vals.push((patch as Record<string, string | number | null>)[k]);
    }
  }
  if (!sets.length) return;
  sets.push("updated_at = ?");
  vals.push(now(), id);
  getDb().prepare(`UPDATE plans SET ${sets.join(", ")} WHERE id = ?`).run(...vals);
}

export function deletePlan(id: string): void {
  getDb().prepare("DELETE FROM plans WHERE id = ?").run(id);
}

function touch(planId: string) {
  getDb().prepare("UPDATE plans SET updated_at = ? WHERE id = ?").run(now(), planId);
}

/**
 * Voeg een artikel toe. Staat hetzelfde catalogusartikel er al in, dan wordt
 * het aantal opgehoogd in plaats van een dubbele regel te maken.
 */
export function addItem(planId: string, line: PlanLine): { item: PlanItem; merged: boolean } {
  const db = getDb();
  if (line.articleSlug) {
    const existing = db.prepare("SELECT * FROM plan_items WHERE plan_id = ? AND article_slug = ?").get(planId, line.articleSlug) as Row | undefined;
    if (existing) {
      db.prepare("UPDATE plan_items SET qty = qty + ? WHERE id = ?").run(line.qty, existing.id as number);
      touch(planId);
      return { item: toItem(db.prepare("SELECT * FROM plan_items WHERE id = ?").get(existing.id as number) as Row), merged: true };
    }
  }
  const max = db.prepare("SELECT COALESCE(MAX(sort), 0) AS m FROM plan_items WHERE plan_id = ?").get(planId) as Row;
  const res = insertItemStmt().run(planId, line.articleSlug, line.name, line.category, line.qty, line.unit, line.acquisition, line.unitPrice, line.priority, line.note, line.source, (max.m as number) + 1);
  touch(planId);
  return { item: toItem(db.prepare("SELECT * FROM plan_items WHERE id = ?").get(res.lastInsertRowid) as Row), merged: false };
}

const ITEM_FIELDS: Record<string, string> = {
  name: "name",
  category: "category",
  qty: "qty",
  unit: "unit",
  acquisition: "acquisition",
  unitPrice: "unit_price",
  actualCost: "actual_cost",
  priority: "priority",
  note: "note",
  checked: "checked",
};

export function updateItem(planId: string, itemId: number, patch: Partial<PlanItem>): PlanItem | null {
  const sets: string[] = [];
  const vals: (string | number | null)[] = [];
  for (const [k, col] of Object.entries(ITEM_FIELDS)) {
    if (k in patch) {
      const v = (patch as Record<string, unknown>)[k];
      sets.push(`${col} = ?`);
      vals.push(typeof v === "boolean" ? (v ? 1 : 0) : (v as string | number | null));
    }
  }
  const db = getDb();
  if (sets.length) {
    db.prepare(`UPDATE plan_items SET ${sets.join(", ")} WHERE id = ? AND plan_id = ?`).run(...vals, itemId, planId);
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

export function addTask(planId: string, t: { phase: PlanTask["phase"]; title: string; description?: string; offsetDays: number }): PlanTask {
  const db = getDb();
  const res = db
    .prepare("INSERT INTO plan_tasks (plan_id, phase, title, description, offset_days, source) VALUES (?, ?, ?, ?, ?, 'handmatig')")
    .run(planId, t.phase, t.title, t.description ?? "", t.offsetDays);
  touch(planId);
  return toTask(db.prepare("SELECT * FROM plan_tasks WHERE id = ?").get(res.lastInsertRowid) as Row);
}

export function updateTask(planId: string, taskId: number, patch: Partial<Pick<PlanTask, "done" | "title" | "description" | "offsetDays" | "phase">>): PlanTask | null {
  const map: Record<string, string> = { done: "done", title: "title", description: "description", offsetDays: "offset_days", phase: "phase" };
  const sets: string[] = [];
  const vals: (string | number)[] = [];
  for (const [k, col] of Object.entries(map)) {
    if (k in patch) {
      const v = (patch as Record<string, unknown>)[k];
      sets.push(`${col} = ?`);
      vals.push(typeof v === "boolean" ? (v ? 1 : 0) : (v as string | number));
    }
  }
  const db = getDb();
  if (sets.length) {
    db.prepare(`UPDATE plan_tasks SET ${sets.join(", ")} WHERE id = ? AND plan_id = ?`).run(...vals, taskId, planId);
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
