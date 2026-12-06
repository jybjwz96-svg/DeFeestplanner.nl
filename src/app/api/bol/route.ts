import { bestBolProducts, bolCatalogConfigured } from "@/lib/bolCatalog";

/**
 * GET /api/bol?q=ballonnen → de beste bol-producten voor die zoekterm.
 * Antwoord wordt een dag op het CDN van Netlify bewaard, zodat elke zoekterm
 * maar zelden echt bij bol wordt opgevraagd.
 */
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (!q || !bolCatalogConfigured()) return Response.json({ products: [] });
  try {
    const products = await bestBolProducts(q);
    return Response.json(
      { products },
      { headers: { "Cache-Control": "public, max-age=3600", "Netlify-CDN-Cache-Control": "public, durable, max-age=86400, stale-while-revalidate=604800" } },
    );
  } catch {
    // bol niet bereikbaar: de bezoeker krijgt gewoon de zoeklink.
    return Response.json({ products: [] }, { headers: { "Cache-Control": "public, max-age=300" } });
  }
}
