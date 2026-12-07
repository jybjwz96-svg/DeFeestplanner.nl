import { bestBolProducts, bolCatalogConfigured, bolStatus } from "@/lib/bolCatalog";

/**
 * GET /api/bol?q=ballonnen → de beste bol-producten voor die zoekterm.
 * Antwoord wordt een dag op het CDN van Netlify bewaard, zodat elke zoekterm
 * maar zelden echt bij bol wordt opgevraagd.
 * GET /api/bol?controle → toont of de koppeling werkt (voor de eigenaar, zonder geheimen).
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  // /api/bol?controle → laat zien of de koppeling met bol werkt (zonder geheime gegevens).
  if (params.has("controle")) return Response.json(await bolStatus(), { headers: { "Cache-Control": "no-store" } });
  const q = (params.get("q") ?? "").trim().slice(0, 80);
  if (!q || !bolCatalogConfigured()) return Response.json({ products: [] });
  try {
    const products = await bestBolProducts(q);
    return Response.json(
      { products },
      { headers: { "Cache-Control": "public, max-age=3600", "Netlify-CDN-Cache-Control": "public, durable, max-age=86400, stale-while-revalidate=604800", "Netlify-Vary": "query=q" } },
    );
  } catch (e) {
    // Zichtbaar in de Netlify-functielogs, zodat we kunnen zien wat er misgaat.
    console.error("bol toppers:", (e as Error).message);
    // bol niet bereikbaar: de bezoeker krijgt gewoon de zoeklink.
    return Response.json({ products: [] }, { headers: { "Cache-Control": "public, max-age=300", "Netlify-Vary": "query=q" } });
  }
}
