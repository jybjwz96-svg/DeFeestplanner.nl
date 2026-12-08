import { bolTopResponse } from "@/lib/bolTopResponse";

/**
 * GET /api/bol/top/beste/ballonnen of /api/bol/top/voordelig/ballonnen → de toppers voor die zoekterm.
 * Zoekterm en keuze staan in het pad, zodat het CDN elk artikel apart bewaart.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ mode: string; q: string }> }) {
  const { mode, q } = await params;
  let term = q;
  try {
    term = decodeURIComponent(q);
  } catch {
    /* was al leesbaar */
  }
  // "~" in het pad scheidt stijl en artikel ("disco~ballonnen"), zie BolTopPicks.
  return bolTopResponse(term.replace("~", "|"), mode === "voordelig");
}
