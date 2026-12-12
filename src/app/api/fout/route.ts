import { rateLimit, LIMITS } from "@/lib/rateLimit";
import { normalizeEntry } from "@/lib/errorReport";
import { logError } from "@/lib/db/errors";

/**
 * Foutmelder: de browser meldt hier fouten (via sendBeacon). Antwoordt altijd 204,
 * zodat een kapotte melding nooit zelf weer een fout op het scherm geeft.
 */
export async function POST(req: Request) {
  try {
    const [max, windowMs] = LIMITS.fout;
    rateLimit(req, "fout", max, windowMs);
    const text = (await req.text()).slice(0, 5000);
    const body = JSON.parse(text) as Record<string, unknown>;
    const entry = normalizeEntry({ ...body, source: body.source === "pagina" ? "pagina" : "browser" }, req.headers.get("user-agent") ?? "");
    if (entry) await logError(entry);
  } catch {
    // stil negeren (te vaak, kapotte JSON, ...)
  }
  return new Response(null, { status: 204 });
}
