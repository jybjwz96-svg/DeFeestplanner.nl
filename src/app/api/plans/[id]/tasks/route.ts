import { taskCreateSchema } from "@/lib/validation";
import { handle, json, parseBody, requireOwner } from "@/lib/api";
import { addTask } from "@/lib/db/plans";
import type { TaskPhase } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };

export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireOwner(id);
  const body = await parseBody(req, taskCreateSchema);
  return json((await addTask(id, { ...body, phase: body.phase as TaskPhase })), 201);
});
