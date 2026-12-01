import { HELPER_TASK_FIELDS, taskPatchSchema } from "@/lib/validation";
import { ApiError, handle, json, parseBody, parseId, requireAccess } from "@/lib/api";
import { deleteTask, updateTask } from "@/lib/db/plans";

type Ctx = { params: Promise<{ id: string; taskId: string }> };

/** Organisator mag alles wijzigen; helpers taken afvinken en op hun naam zetten. */
export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const { id, taskId } = await ctx.params;
  const level = await requireAccess(id, req, "helper");
  const patch = await parseBody(req, taskPatchSchema);
  if (level === "helper" && Object.keys(patch).some((k) => !(HELPER_TASK_FIELDS as readonly string[]).includes(k))) {
    throw new ApiError(403, "Als helper kun je taken afvinken en op je naam zetten.");
  }
  const task = await updateTask(id, parseId(taskId), patch);
  if (!task) throw new ApiError(404, "Taak niet gevonden.");
  return json(task);
});

export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  const { id, taskId } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  if (!(await deleteTask(id, parseId(taskId)))) throw new ApiError(404, "Taak niet gevonden.");
  return json({ ok: true });
});
