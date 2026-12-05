import { ImageResponse } from "next/og";
import { AppIconArt } from "@/lib/og/appIcon";

const SIZES = [192, 512];
export const dynamicParams = false;
export const generateStaticParams = () => SIZES.map((s) => ({ size: `${s}.png` }));

/** PNG-app-iconen (192 en 512 pixels), nodig om de site op Android als app te installeren. */
export async function GET(_req: Request, ctx: { params: Promise<{ size: string }> }) {
  const n = Number((await ctx.params).size.replace(/\.png$/, ""));
  const px = SIZES.includes(n) ? n : 192;
  return new ImageResponse(<AppIconArt px={px} />, { width: px, height: px, headers: { "Cache-Control": "public, max-age=604800, immutable" } });
}
