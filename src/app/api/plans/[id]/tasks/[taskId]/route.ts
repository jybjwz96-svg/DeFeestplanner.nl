import { taskPatchSchema } from "@/lib/validation";
import { ApiError, handle, json, parseBody, parseId, requireOwner } from "@/lib/api";
import { deleteTask, updateTask } from "@/lib/db/plans";
import type { TaskPhase } from "@/lib/types";

type Ctx = { params: Promise<{ id: string; taskId: string }> };

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const { id, taskId } = await ctx.params;
  await requireOwner(id);
  const patch = await parseBody(req, taskPatchSchema);
  const task = (await updateTask(id, parseId(taskId), { ...patch, phase: patch.phase as TaskPhase | undefined }));
  if (!task) throw new ApiError(404, "Taak niet gevonden.");
  return json(task);
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const { id, taskId } = await ctx.params;
  await requireOwner(id);
  if (!(await deleteTask(id, parseId(taskId)))) throw new ApiError(404, "Taak niet gevonden.");
  return json({ ok: true });
});
