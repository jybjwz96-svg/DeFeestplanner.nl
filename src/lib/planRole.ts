import "server-only";
import { getAccountId } from "./auth";
import { getPlanAccess } from "./db/plans";
import { isMember } from "./db/social";

export type PlanRole = "eigenaar" | "mede";

/** Rol van het ingelogde account bij een feest: organisator, mede-planner (vriend) of niets. */
export async function planRole(planId: string, accountId?: string | null): Promise<PlanRole | null> {
  const id = accountId === undefined ? await getAccountId() : accountId;
  if (!id) return null;
  const access = await getPlanAccess(planId).catch(() => null);
  if (!access) return null;
  if (access.ownerId === id) return "eigenaar";
  return (await isMember(planId, id).catch(() => false)) ? "mede" : null;
}

/** Voor API-routes: ingelogd én organisator of mede-planner, anders een nette fout. */
export async function requirePlanRole(planId: string): Promise<{ accountId: string; role: PlanRole; ownerId: string }> {
  const { ApiError } = await import("./api");
  const { requireAccountId } = await import("./auth");
  const accountId = await requireAccountId();
  const access = await getPlanAccess(planId);
  if (!access) throw new ApiError(404, "Dit feest bestaat niet (meer).");
  if (access.ownerId === accountId) return { accountId, role: "eigenaar", ownerId: access.ownerId };
  if (await isMember(planId, accountId)) return { accountId, role: "mede", ownerId: access.ownerId };
  throw new ApiError(403, "Je plant dit feest niet mee.");
}
