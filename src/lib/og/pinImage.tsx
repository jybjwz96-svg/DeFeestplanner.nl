import "server-only";
import { ImageResponse } from "next/og";
import { PIN_SIZE, type PinCard } from "@/lib/pin";
import { Mark, loadFonts } from "./shareImage";

const C = { bg: "#fcfaf6", ink: "#2b2420", soft: "#5f544b", accent: "#c2643c", accentSoft: "#f6e1d4", cream: "#FCE3B6", line: "#ece2d3" };
const PHOTO_H = 900;

/** Foto ophalen als data-URL. Lukt het niet, dan maken we het plaatje zonder foto. */
async function loadPhoto(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(`${url}?auto=format&fm=jpg&fit=crop&w=${PIN_SIZE.width}&h=${PHOTO_H}&q=70`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

function titleSize(t: string) {
  if (t.length <= 22) return 92;
  if (t.length <= 36) return 80;
  if (t.length <= 52) return 68;
  return 58;
}

/** Vlaggetjes-slinger voor plaatjes zonder foto. */
function Bunting({ top }: { top: number }) {
  const flags = [C.accent, C.cream, "#6f8560", C.accentSoft, "#c99a45", C.accent, C.cream, "#6f8560", C.accentSoft, "#c99a45"];
  return (
    <svg width="1000" height="140" viewBox="0 0 1000 140" style={{ position: "absolute", top, left: 0 }}>
      <path d="M-20 20 Q500 110 1020 20" stroke="#8a7d72" strokeWidth="2" fill="none" opacity=".5" />
      {flags.map((fill, i) => {
        const x = 50 + i * 100;
        const t = (x + 20) / 1040;
        const y = 20 + 2 * (1 - t) * t * 90;
        return <path key={i} d={`M${x - 26} ${y} L${x + 26} ${y} L${x} ${y + 54} Z`} fill={fill} />;
      })}
    </svg>
  );
}

export async function renderPinImage(card: PinCard) {
  const [photo, fonts] = await Promise.all([loadPhoto(card.photo), loadFonts()]);
  const title = card.title.length > 70 ? `${card.title.slice(0, 67).trimEnd()}…` : card.title;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative", background: C.bg, fontFamily: "Inter", color: C.ink }}>
        {photo ? (
          <div style={{ display: "flex", position: "relative", width: "100%", height: PHOTO_H }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} width={PIN_SIZE.width} height={PHOTO_H} alt="" style={{ objectFit: "cover" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 160, display: "flex", backgroundImage: `linear-gradient(to bottom, rgba(252,250,246,0), ${C.bg})` }} />
            <div style={{ position: "absolute", top: 48, left: 48, display: "flex", fontSize: 32, fontWeight: 600, color: "#fff", background: C.accent, borderRadius: 9999, padding: "12px 30px" }}>{card.label}</div>
          </div>
        ) : (
          <div style={{ display: "flex", position: "relative", width: "100%", height: 560, background: C.accentSoft }}>
            <Bunting top={30} />
            <div style={{ position: "absolute", right: -120, bottom: -160, width: 520, height: 520, borderRadius: 9999, background: C.cream, display: "flex" }} />
            <div style={{ position: "absolute", left: 70, bottom: 70, display: "flex" }}>
              <Mark size={220} />
            </div>
            <div style={{ position: "absolute", top: 210, right: 70, display: "flex", fontSize: 32, fontWeight: 600, color: "#fff", background: C.accent, borderRadius: 9999, padding: "12px 30px" }}>{card.label}</div>
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flexGrow: 1, padding: "20px 64px 60px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: "Fraunces", fontWeight: 600, fontSize: titleSize(title), lineHeight: 1.06, letterSpacing: -1.5 }}>{title}</div>
            {card.subtitle && <div style={{ display: "flex", marginTop: 22, fontSize: 36, lineHeight: 1.3, color: C.soft }}>{card.subtitle.length > 80 ? `${card.subtitle.slice(0, 77).trimEnd()}…` : card.subtitle}</div>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
            <div style={{ display: "flex", alignSelf: "flex-start", fontSize: 36, fontWeight: 600, color: "#fff", background: C.accent, borderRadius: 9999, padding: "20px 40px" }}>{card.cta} →</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: `2px solid ${C.line}`, paddingTop: 26 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <Mark size={64} />
                <div style={{ display: "flex", fontFamily: "Fraunces", fontWeight: 600, fontSize: 40 }}>
                  De<span style={{ color: C.accent, marginLeft: 12 }}>Feestplanners</span>
                </div>
              </div>
              <div style={{ display: "flex", fontSize: 30, color: C.soft }}>defeestplanners.nl</div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...PIN_SIZE, fonts, headers: { "Cache-Control": "public, max-age=86400", "Netlify-CDN-Cache-Control": "public, s-maxage=31536000, durable" } },
  );
}
