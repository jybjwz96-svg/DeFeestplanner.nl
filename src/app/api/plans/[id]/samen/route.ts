import { z } from "zod";
import { ApiError, handle, json, parseBody } from "@/lib/api";
import { requirePlanRole } from "@/lib/planRole";
import { MAX_MEMBERS, addMember, areFriends, listMemberIds } from "@/lib/db/social";

type Ctx = { params: Promise<{ id: string }> };

/** Organisator voegt een vriend toe als mede-planner. */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  const { accountId, role } = await requirePlanRole(id);
  if (role !== "eigenaar") throw new ApiError(403, "Alleen de organisator kan mede-planners toevoegen.");
  const { friendId } = await parseBody(req, z.object({ friendId: z.string().uuid() }));
  if (!(await areFriends(accountId, friendId))) throw new ApiError(403, "Je kunt alleen vrienden toevoegen.");
  if ((await listMemberIds(id)).length >= MAX_MEMBERS) throw new ApiError(422, `Maximaal ${MAX_MEMBERS} mede-planners per feest.`);
  await addMember(id, friendId);
  return json({ ok: true }, 201);
});
