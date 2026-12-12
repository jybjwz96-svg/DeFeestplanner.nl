import { ApiError, handle, json, parseBody } from "@/lib/api";
import { ownsPlan, requireAccountId } from "@/lib/auth";
import { MAX_REMINDERS, createReminder, listReminders } from "@/lib/db/accountExtra";
import { reminderSchema } from "@/lib/accountValidation";

export const GET = handle(async () => {
  const id = await requireAccountId();
  return json({ reminders: await listReminders(id) });
});

export const POST = handle(async (req: Request) => {
  const id = await requireAccountId();
  const r = await parseBody(req, reminderSchema);
  if (!(await ownsPlan(id, r.planId))) throw new ApiError(403, "Dit feest hoort niet bij je account.");
  if ((await listReminders(id)).length >= MAX_REMINDERS) throw new ApiError(422, `Je kunt maximaal ${MAX_REMINDERS} herinneringen bewaren. Ruim eerst oude op.`);
  return json({ reminder: await createReminder(id, r) }, 201);
});
