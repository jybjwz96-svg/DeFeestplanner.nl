import type { GeneratedTask, Plan, PlanDetail, PlanInput, PlanItem, PlanLine, PlanTask } from "@/lib/types";
import { sqlitePlans, supabasePlans, usingSupabase } from "./backend";

/** Planningen van gebruikers in de actieve database. Alle functies zijn asynchroon. */
export interface PlanSummary {
  plan: Plan;
  estimated: number;
  itemCount: number;
  itemsChecked: number;
  taskCount: number;
  tasksDone: number;
}

type TaskPatch = Partial<Pick<PlanTask, "done" | "title" | "description" | "offsetDays" | "phase">>;
type NewTask = { phase: PlanTask["phase"]; title: string; description?: string; offsetDays: number };

const repo = () => (usingSupabase() ? supabasePlans() : sqlitePlans());

export async function createPlan(ownerId: string, input: PlanInput, lines: PlanLine[], tasks: GeneratedTask[], customCategories: string[] = []): Promise<Plan> {
  return (await repo()).createPlan(ownerId, input, lines, tasks, customCategories);
}
export async function getPlan(id: string): Promise<PlanDetail | null> {
  return (await repo()).getPlan(id);
}
export async function getPlanByShareToken(token: string): Promise<PlanDetail | null> {
  return (await repo()).getPlanByShareToken(token);
}
export async function getPlanOwner(id: string): Promise<string | null> {
  return (await repo()).getPlanOwner(id);
}
export async function listPlansForOwner(ownerId: string): Promise<PlanSummary[]> {
  return (await repo()).listPlansForOwner(ownerId);
}
export async function updatePlan(id: string, patch: Partial<PlanInput>): Promise<void> {
  return (await repo()).updatePlan(id, patch);
}
export async function deletePlan(id: string): Promise<void> {
  return (await repo()).deletePlan(id);
}
export async function addItem(planId: string, line: PlanLine): Promise<{ item: PlanItem; merged: boolean }> {
  return (await repo()).addItem(planId, line);
}
export async function updateItem(planId: string, itemId: number, patch: Partial<PlanItem>): Promise<PlanItem | null> {
  return (await repo()).updateItem(planId, itemId, patch);
}
export async function deleteItem(planId: string, itemId: number): Promise<boolean> {
  return (await repo()).deleteItem(planId, itemId);
}
export async function addTask(planId: string, t: NewTask): Promise<PlanTask> {
  return (await repo()).addTask(planId, t);
}
export async function updateTask(planId: string, taskId: number, patch: TaskPatch): Promise<PlanTask | null> {
  return (await repo()).updateTask(planId, taskId, patch);
}
export async function deleteTask(planId: string, taskId: number): Promise<boolean> {
  return (await repo()).deleteTask(planId, taskId);
}
export async function addCategory(planId: string, name: string): Promise<void> {
  return (await repo()).addCategory(planId, name);
}
