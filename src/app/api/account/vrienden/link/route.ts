import { handle, json } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { renewFriendToken } from "@/lib/db/social";

/** Nieuwe uitnodigingslink; de oude werkt daarna niet meer. */
export const POST = handle(async () => json({ token: await renewFriendToken(await requireAccountId()) }));
