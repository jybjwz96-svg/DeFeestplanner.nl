import type { PartyTheme } from "@/lib/types";
import { Icon } from "./Icon";
import { unsplashSrcSet } from "@/data/styles";
import { LazyImg } from "./LazyImg";

/**
 * Sfeerbeeld van een feesttype. Als er een foto is ingesteld (imageUrl) wordt
 * die getoond, anders een geïllustreerd verloop in de kleuren van het feest.
 */
export function PartyVisual({
  theme,
  icon,
  imageUrl,
  name,
  className = "",
  size = "md",
  priority = false,
  iconAlign = "center",
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  defer = false,
}: {
  theme: PartyTheme;
  icon: string;
  imageUrl?: string | null;
  name: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  priority?: boolean;
  /** "end": icoon rechtsboven, zodat tekst eroverheen (zoals op de feestpagina) vrij blijft. */
  iconAlign?: "center" | "end";
  /** Hoe breed de foto op het scherm is, zodat de browser de juiste maat kiest. */
  sizes?: string;
  /** Pas laden als de foto bijna in beeld is (voor veegrijen en lange lijsten). */
  defer?: boolean;
}) {
  const iconSize = size === "lg" ? "h-14 w-14" : size === "sm" ? "h-7 w-7" : "h-10 w-10";
  const ring = size === "lg" ? "h-28 w-28" : size === "sm" ? "h-14 w-14" : "h-20 w-20";
  return (
    <div className={`relative isolate overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}>
      {imageUrl ? (
        defer && !priority ? (
          <LazyImg src={imageUrl} srcSet={unsplashSrcSet(imageUrl)} sizes={sizes} alt={name} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} srcSet={unsplashSrcSet(imageUrl)} sizes={sizes} alt={name} className="absolute inset-0 h-full w-full object-cover" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
        )
      ) : (
        <>
          <Bunting color={theme.accent} />
          <div className="absolute -bottom-10 -right-8 h-40 w-40 rounded-full bg-white/20 blur-[1px]" />
          <div className="absolute -left-6 top-1/3 h-20 w-20 rounded-full bg-white/15" />
          <div className={iconAlign === "end" ? "absolute inset-0 hidden items-start justify-end p-10 pt-20 sm:flex" : "absolute inset-0 grid place-items-center"}>
            <div className={`grid ${ring} place-items-center rounded-full bg-white/85 shadow-[var(--shadow-soft)] backdrop-blur`}>
              <span style={{ color: theme.accent }}>
                <Icon name={icon} className={iconSize} strokeWidth={1.5} />
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Bunting({ color }: { color: string }) {
  const flags = Array.from({ length: 9 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-12 w-full" aria-hidden>
      <path d="M0 6 Q200 46 400 6" stroke="rgba(255,255,255,.8)" strokeWidth="1.5" fill="none" />
      {flags.map((i) => {
        const x = 22 + i * 44;
        const t = x / 400;
        const y = 6 + 40 * 2 * t * (1 - t);
        return <path key={i} d={`M${x - 9} ${y} L${x + 9} ${y} L${x} ${y + 16} Z`} fill={i % 2 ? "rgba(255,255,255,.85)" : color} opacity={i % 2 ? 1 : 0.75} />;
      })}
    </svg>
  );
}

/** Geïllustreerde hero: een gedekte lange tafel onder lichtsnoeren in de avondzon. */
export function HeroScene({ className = "" }: { className?: string }) {
  const bulbs = Array.from({ length: 13 }, (_, i) => i);
  const bulbs2 = Array.from({ length: 11 }, (_, i) => i);
  const arc = (x: number, y0: number, sag: number, w: number) => {
    const t = x / w;
    return y0 + sag * 4 * t * (1 - t);
  };
  return (
    <svg viewBox="0 0 640 480" className={className} role="img" aria-label="Illustratie van een gedekte feesttafel onder lichtsnoeren">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3C9A6" />
          <stop offset=".55" stopColor="#F7DCC0" />
          <stop offset="1" stopColor="#FBEEDD" />
        </linearGradient>
        <radialGradient id="sun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#FFF4DA" />
          <stop offset="1" stopColor="#FFF4DA" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity=".95" />
          <stop offset="1" stopColor="#FFE7A8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C9C59A" />
          <stop offset="1" stopColor="#A9AE7E" />
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#sky)" />
      <circle cx="470" cy="250" r="160" fill="url(#sun)" />
      <circle cx="470" cy="250" r="46" fill="#FBE2B8" />
      {/* bomen */}
      <g fill="#9DA67A" opacity=".75">
        <ellipse cx="60" cy="300" rx="90" ry="110" />
        <ellipse cx="600" cy="290" rx="80" ry="120" />
      </g>
      <g fill="#8A9468" opacity=".8">
        <ellipse cx="130" cy="330" rx="70" ry="80" />
        <ellipse cx="545" cy="335" rx="60" ry="75" />
      </g>
      <rect y="340" width="640" height="140" fill="url(#grass)" />
      {/* lichtsnoeren */}
      <path d={`M0 70 Q320 230 640 70`} stroke="#5B4A3E" strokeWidth="1.6" fill="none" />
      <path d={`M0 30 Q320 170 640 30`} stroke="#5B4A3E" strokeWidth="1.4" fill="none" opacity=".7" />
      {bulbs.map((i) => {
        const x = 25 + i * 49;
        const y = arc(x, 70, 80, 640) + 6;
        return (
          <g key={`a${i}`} className="animate-twinkle" style={{ animationDelay: `${(i % 5) * 0.4}s` }}>
            <circle cx={x} cy={y + 6} r="16" fill="url(#glow)" />
            <circle cx={x} cy={y + 6} r="5.5" fill="#FFE9B0" />
          </g>
        );
      })}
      {bulbs2.map((i) => {
        const x = 40 + i * 56;
        const y = arc(x, 30, 70, 640) + 5;
        return (
          <g key={`b${i}`} className="animate-twinkle" style={{ animationDelay: `${(i % 4) * 0.5 + 0.2}s` }}>
            <circle cx={x} cy={y + 5} r="12" fill="url(#glow)" />
            <circle cx={x} cy={y + 5} r="4" fill="#FFF0C8" />
          </g>
        );
      })}
      {/* vlaggetjes */}
      {Array.from({ length: 10 }, (_, i) => {
        const x = 70 + i * 55;
        const y = arc(x, 120, 60, 640);
        const colors = ["#C2643C", "#F2E6D3", "#6F8560", "#C99A45"];
        return <path key={`f${i}`} d={`M${x - 11} ${y} L${x + 11} ${y} L${x} ${y + 20} Z`} fill={colors[i % 4]} />;
      })}
      <path d="M0 120 Q320 240 640 120" stroke="#5B4A3E" strokeWidth="1" fill="none" opacity=".5" />
      {/* tafel */}
      <path d="M90 360 L550 360 L590 400 L50 400 Z" fill="#FFFDF8" />
      <path d="M50 400 L590 400 L590 410 L50 410 Z" fill="#E9DDCA" />
      <rect x="80" y="410" width="10" height="50" fill="#7A6250" />
      <rect x="550" y="410" width="10" height="50" fill="#7A6250" />
      <path d="M150 362 Q320 378 490 362" stroke="#D9C2A0" strokeWidth="10" fill="none" opacity=".7" />
      {/* borden, glazen, kaarsen, bloemen */}
      {[130, 210, 290, 370, 450, 520].map((x, i) => (
        <g key={`p${i}`}>
          <ellipse cx={x} cy="386" rx="18" ry="5" fill="#F3ECE1" stroke="#E1D3BE" />
          <path d={`M${x + 22} 372 l4 0 l-1 12 l-2 0 z`} fill="#E8F1F1" stroke="#C9D7D8" strokeWidth=".6" />
        </g>
      ))}
      {[180, 330, 470].map((x, i) => (
        <g key={`c${i}`}>
          <rect x={x - 3} y="345" width="6" height="18" rx="1" fill="#FFF7EA" />
          <ellipse cx={x} cy="340" rx="2.6" ry="5" fill="#F6B04A" className="animate-twinkle" />
          <circle cx={x} cy="340" r="14" fill="url(#glow)" />
        </g>
      ))}
      {[250, 410].map((x, i) => (
        <g key={`v${i}`}>
          <rect x={x - 7} y="348" width="14" height="16" rx="5" fill="#D7C7B0" />
          <circle cx={x - 6} cy="342" r="6" fill="#E59B7B" />
          <circle cx={x + 5} cy="340" r="6.5" fill="#F2C9A5" />
          <circle cx={x} cy="333" r="5.5" fill="#C2643C" />
          <path d={`M${x - 12} 346 q5 -10 12 -4 q6 -8 12 3`} stroke="#6F8560" strokeWidth="2" fill="none" />
        </g>
      ))}
      {/* stoelen */}
      {[120, 220, 320, 420, 520].map((x, i) => (
        <g key={`s${i}`} fill="#8C7462">
          <rect x={x} y="418" width="34" height="6" rx="2" />
          <rect x={x + 2} y="424" width="4" height="34" />
          <rect x={x + 28} y="424" width="4" height="34" />
        </g>
      ))}
    </svg>
  );
}
