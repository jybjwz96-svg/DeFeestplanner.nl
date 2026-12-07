import { bolStatus } from "@/lib/bolCatalog";
import { bolTopResponse } from "@/lib/bolTopResponse";

/**
 * GET /api/bol?q=ballonnen → de beste bol-producten voor die zoekterm.
 * Antwoord wordt een dag op het CDN van Netlify bewaard, zodat elke zoekterm
 * maar zelden echt bij bol wordt opgevraagd.
 * GET /api/bol?q=ballonnen&voordelig=1 → idem, maar de voordeligste goede producten (bij een ingevuld budget).
 * GET /api/bol?controle → toont of de koppeling werkt (voor de eigenaar, zonder geheimen).
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  // /api/bol?controle → laat zien of de koppeling met bol werkt (zonder geheime gegevens).
  if (params.has("controle")) return Response.json(await bolStatus(), { headers: { "Cache-Control": "no-store" } });
  return bolTopResponse(params.get("q") ?? "", params.get("voordelig") === "1");
}
