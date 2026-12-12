import { handle, json, parseBody } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { getProfile, saveProfile } from "@/lib/db/social";
import { profileSchema } from "@/lib/accountValidation";

export const GET = handle(async () => json({ profile: await getProfile(await requireAccountId()) }));

export const PUT = handle(async (req: Request) => {
  const id = await requireAccountId();
  const p = await parseBody(req, profileSchema);
  await saveProfile(id, p);
  return json({ profile: p });
});
