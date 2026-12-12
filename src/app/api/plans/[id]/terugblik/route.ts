import { handle, json, parseBody, requireAccess } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { setReview } from "@/lib/db/account";
import { reviewSchema } from "@/lib/accountValidation";

type Ctx = { params: Promise<{ id: string }> };

/** Terugblik na het feest bewaren (cijfer, wat ging goed, wat volgende keer anders). */
export const PUT = handle(async (req: Request, ctx: Ctx) => {
  await requireAccountId();
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const review = await parseBody(req, reviewSchema);
  await setReview(id, review);
  return json({ review });
});
