import { textHelpSchema } from "@/lib/validation";
import { ApiError, handle, json, parseBody } from "@/lib/api";
import { writeText } from "@/lib/texts";

/** Eenvoudige rem tegen misbruik: maximaal 10 teksten per minuut per bezoeker (per serverinstantie). */
const hits = new Map<string, number[]>();
function rateLimit(req: Request) {
  const ip = req.headers.get("x-nf-client-connection-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "onbekend";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 10) throw new ApiError(429, "Even rustig aan: probeer het over een minuutje opnieuw.");
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
}

/** Schrijft een feesttekst (gedicht, versje, speech of bedankje). */
export const POST = handle(async (req: Request) => {
  rateLimit(req);
  const body = await parseBody(req, textHelpSchema);
  return json(await writeText(body));
});
