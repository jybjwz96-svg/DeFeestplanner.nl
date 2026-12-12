import { ApiError, handle, json, parseBody } from "@/lib/api";
import { requirePlanRole } from "@/lib/planRole";
import { MAX_MESSAGES, addMessage, countMessages, listMessages } from "@/lib/db/social";
import { messageSchema } from "@/lib/accountValidation";
import { limit } from "@/lib/rateLimit";

type Ctx = { params: Promise<{ id: string }> };

/** Berichten ophalen; met ?na=<tijd> alleen nieuwe (de chat vraagt dit elke paar seconden). */
export const GET = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requirePlanRole(id);
  const after = new URL(req.url).searchParams.get("na");
  const valid = after && !Number.isNaN(Date.parse(after)) ? after : undefined;
  return json({ messages: await listMessages(id, valid) }, 200);
});

export const POST = handle(async (req: Request, ctx: Ctx) => {
  limit(req, "chat");
  const { id } = await ctx.params;
  const { accountId } = await requirePlanRole(id);
  const { text } = await parseBody(req, messageSchema);
  if ((await countMessages(id)) >= MAX_MESSAGES) throw new ApiError(422, "Deze chat is vol. Verwijder oude berichten om verder te praten.");
  return json({ message: await addMessage(id, accountId, text) }, 201);
});
