import { textHelpSchema } from "@/lib/validation";
import { handle, json, parseBody } from "@/lib/api";
import { rateLimit } from "@/lib/rateLimit";
import { writeText } from "@/lib/texts";

/** Schrijft een feesttekst (gedicht, versje, speech of bedankje). */
export const POST = handle(async (req: Request) => {
  rateLimit(req, "teksten", 10, 60_000);
  const body = await parseBody(req, textHelpSchema);
  return json(await writeText(body));
});
