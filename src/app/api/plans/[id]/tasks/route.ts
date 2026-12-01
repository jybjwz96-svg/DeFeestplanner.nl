import { taskCreateSchema } from "@/lib/validation";
import { handle, json, parseBody, requireAccess } from "@/lib/api";
import { addTask } from "@/lib/db/plans";

type Ctx = { params: Promise<{ id: string }> };

export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const body = await parseBody(req, taskCreateSchema);
  return json(await addTask(id, body), 201);
});
