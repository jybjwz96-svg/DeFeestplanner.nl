import { ApiError, handle, json, parseBody } from "@/lib/api";
import { ownsPlan, requireAccountId } from "@/lib/auth";
import { MAX_WISHES, createWish, listWishes } from "@/lib/db/accountExtra";
import { wishSchema } from "@/lib/accountValidation";

export const GET = handle(async () => {
  const id = await requireAccountId();
  return json({ wishes: await listWishes(id) });
});

export const POST = handle(async (req: Request) => {
  const id = await requireAccountId();
  const w = await parseBody(req, wishSchema);
  if (!(await ownsPlan(id, w.planId))) throw new ApiError(403, "Dit feest hoort niet bij je account.");
  const list = await listWishes(id);
  if (list.length >= MAX_WISHES) throw new ApiError(422, `Je kunt maximaal ${MAX_WISHES} producten bewaren.`);
  // Zelfde link al bewaard? Dan niet dubbel.
  const dup = w.url ? list.find((x) => x.url === w.url) : undefined;
  if (dup) return json({ wish: dup, existed: true });
  return json({ wish: await createWish(id, w) }, 201);
});
