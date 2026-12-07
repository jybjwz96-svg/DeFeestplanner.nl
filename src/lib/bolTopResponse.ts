import "server-only";
import { bestBolProducts, bolCatalogConfigured } from "@/lib/bolCatalog";

/**
 * Antwoord met de toppers. De zoekterm hoort in het webadres-pad (zie /api/bol/top/...):
 * het CDN van Netlify bewaarde antwoorden eerst zonder naar ?q= te kijken, waardoor elk
 * artikel dezelfde producten kreeg.
 */
export async function bolTopResponse(rawQ: string, voordelig: boolean) {
  const q = rawQ.trim().slice(0, 80);
  if (!q || !bolCatalogConfigured()) return Response.json({ products: [] }, { headers: { "Cache-Control": "no-store" } });
  try {
    const products = await bestBolProducts(q, voordelig);
    return Response.json(
      { products },
      { headers: { "Cache-Control": "public, max-age=3600", "Netlify-CDN-Cache-Control": "public, durable, max-age=86400, stale-while-revalidate=604800", "Netlify-Vary": "query=q|voordelig" } },
    );
  } catch (e) {
    // Zichtbaar in de Netlify-functielogs, zodat we kunnen zien wat er misgaat.
    console.error("bol toppers:", (e as Error).message);
    // bol niet bereikbaar: de bezoeker krijgt gewoon de zoeklink.
    return Response.json({ products: [] }, { headers: { "Cache-Control": "public, max-age=300", "Netlify-Vary": "query=q|voordelig" } });
  }
}
