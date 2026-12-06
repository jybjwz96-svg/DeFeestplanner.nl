import { LOGO_SQUARE_SVG } from "@/lib/logoArt";

/** Het app-icoon (feesthoedje op terracotta), gedeeld door apple-icon en de app-iconen voor Android. */
export function AppIconArt({ px }: { px: number }) {
  const src = `data:image/svg+xml;base64,${Buffer.from(LOGO_SQUARE_SVG).toString("base64")}`;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} width={px} height={px} alt="" />
    </div>
  );
}
