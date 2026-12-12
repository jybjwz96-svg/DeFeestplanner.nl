import { ApiError, getOwnerId, handle, json } from "@/lib/api";
import { bumpLinkVersion, ownsAnything } from "@/lib/db/owner";
import { makeDeviceToken } from "@/lib/deviceLink";

/** "Nieuwe link maken": alle eerder verstuurde apparaatlinks werken niet meer. */
export const POST = handle(async () => {
  const owner = await getOwnerId();
  if (!owner || !(await ownsAnything(owner))) throw new ApiError(404, "Je hebt op dit apparaat nog geen planning of lijst.");
  const version = await bumpLinkVersion(owner);
  if (version === null) throw new ApiError(503, "Een nieuwe link maken lukt nog niet. Probeer het later opnieuw.");
  const token = makeDeviceToken(owner, version);
  if (!token) throw new ApiError(503, "Een nieuwe link maken lukt nu niet.");
  return json({ key: token });
});
