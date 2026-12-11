import { notFound } from "next/navigation";
import { pinCard } from "@/lib/pin";
import { renderPinImage } from "@/lib/og/pinImage";

/**
 * Staand Pinterest-plaatje (1000 x 1500) voor een gids, feest, ideeënpagina of feeststijl.
 * Niet vooraf gemaakt (dat zijn er ruim 150 van elk 1-2 MB): het plaatje wordt gemaakt als
 * Pinterest het opvraagt en daarna een jaar door Netlify bewaard.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ soort: string; slug: string }> }) {
  const { soort, slug } = await params;
  const card = pinCard(soort, slug);
  if (!card) notFound();
  return renderPinImage(card);
}
