"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const DURATION = 3000;

type Rgb = string; // "r g b"

/** Eén discostijl: kleur van de zaal, lasers, bundels, lichtvlekken en de tint van de discobollen. */
export interface DiscoStyle {
  id: string;
  name: string;
  /** Achtergrond van de donkere zaal. */
  dim: string;
  lasers?: { color: Rgb; from: "top" | "bottom" };
  cones?: Rgb[];
  spots?: Rgb[];
  strobe?: boolean;
  /** CSS-filter voor de discobollen (bijv. goud of roze), leeg = zilver. */
  ballTint?: string;
  balls?: number;
}

export const DISCO_STYLES: DiscoStyle[] = [
  { id: "klassiek", name: "Klassiek", dim: "radial-gradient(ellipse at 50% 0%, rgb(8 18 12 / 0.6), rgb(0 0 0 / 0.75))", lasers: { color: "52 255 120", from: "top" }, balls: 3 },
  { id: "neon", name: "Neon", dim: "radial-gradient(ellipse at 50% 100%, rgb(60 0 70 / 0.6), rgb(0 0 10 / 0.8))", lasers: { color: "255 60 200", from: "bottom" }, spots: ["0 230 255", "255 60 200"], ballTint: "sepia(1) saturate(4) hue-rotate(260deg)", balls: 1 },
  { id: "goud", name: "Gouden avond", dim: "radial-gradient(ellipse at 50% 0%, rgb(40 25 5 / 0.55), rgb(0 0 0 / 0.8))", cones: ["255 200 90", "255 170 60", "255 200 90"], ballTint: "sepia(1) saturate(2.5) hue-rotate(-12deg) brightness(1.05)", balls: 3 },
  { id: "strobe", name: "Club", dim: "radial-gradient(ellipse at 50% 50%, rgb(0 10 40 / 0.6), rgb(0 0 0 / 0.85))", lasers: { color: "70 140 255", from: "top" }, strobe: true, balls: 1 },
  { id: "spots", name: "Lichtshow", dim: "rgb(0 0 0 / 0.72)", spots: ["255 70 70", "70 120 255", "255 210 60", "60 230 140"], cones: ["255 255 255"], balls: 1 },
  { id: "ijs", name: "IJskoud", dim: "radial-gradient(ellipse at 50% 100%, rgb(0 40 60 / 0.55), rgb(0 5 15 / 0.85))", lasers: { color: "120 230 255", from: "bottom" }, cones: ["150 220 255", "150 220 255"], ballTint: "sepia(1) saturate(3) hue-rotate(170deg)", balls: 3 },
];

/** Posities van discobollen, afhankelijk van het aantal. */
const BALL_LAYOUT: Record<number, { x: number; size: number; line: string }[]> = {
  1: [{ x: 50, size: 92, line: "h-8 sm:h-12" }],
  3: [
    { x: 18, size: 54, line: "h-14 sm:h-20" },
    { x: 50, size: 80, line: "h-6 sm:h-10" },
    { x: 82, size: 54, line: "h-14 sm:h-20" },
  ],
};

const TOP_LASERS = [
  { x: 8, from: -10, to: 40, delay: 0 },
  { x: 30, from: -30, to: 25, delay: 0.3 },
  { x: 50, from: 35, to: -35, delay: 0 },
  { x: 70, from: 30, to: -25, delay: 0.3 },
  { x: 92, from: 10, to: -40, delay: 0 },
];
/** Waaier vanaf één punt op de vloer. */
const FAN_LASERS = [-50, -30, -12, 12, 30, 50].map((a, i) => ({ x: 50, from: a - 12, to: a + 12, delay: (i % 2) * 0.25 }));

/**
 * Kleine discolamp linksonder, die meescrollt (zoals het Netlify-logo rechtsonder).
 * Elke klik: 3 seconden feestmodus in een andere stijl (zes stijlen, om de beurt).
 * De laag laat klikken door, dus je kunt gewoon verder.
 */
export function PartyButton() {
  const [run, setRun] = useState(0);
  const [on, setOn] = useState(false);
  const [styleIndex, setStyleIndex] = useState(0);

  useEffect(() => {
    if (!on) return;
    const t = window.setTimeout(() => setOn(false), DURATION);
    return () => window.clearTimeout(t);
  }, [on, run]);

  const style = DISCO_STYLES[styleIndex % DISCO_STYLES.length];

  return (
    <>
      <button
        type="button"
        onClick={() => {
          // Eerste klik: willekeurige stijl; daarna steeds de volgende.
          setStyleIndex((i) => (run === 0 ? Math.floor(Math.random() * DISCO_STYLES.length) : i + 1));
          setRun((r) => r + 1);
          setOn(true);
        }}
        aria-label="Feestmodus aan (een grapje)"
        title="Feestmodus"
        className="disco-lamp no-print fixed bottom-3 left-3 z-40 grid h-9 w-9 place-items-center rounded-full border border-sand-200 bg-white/90 text-lg shadow-sm backdrop-blur"
      >
        <span aria-hidden>🪩</span>
      </button>

      {on && createPortal(<DiscoScene key={run} style={style} />, document.body)}
    </>
  );
}

function DiscoScene({ style }: { style: DiscoStyle }) {
  const lasers = style.lasers ? (style.lasers.from === "top" ? TOP_LASERS : FAN_LASERS) : [];
  const up = style.lasers?.from === "bottom";
  const cones = style.cones ?? [];
  const balls = BALL_LAYOUT[style.balls ?? 3] ?? BALL_LAYOUT[3];
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden data-disco={style.id}>
      <div className="disco-dim absolute inset-0" style={{ background: style.dim }} />
      <div className="disco-spots absolute inset-0" />
      {style.strobe && <div className="disco-strobe absolute inset-0" />}
      {(style.spots ?? []).map((c, i) => (
        <span
          key={`s${i}`}
          className="disco-spot absolute block h-[45vmin] w-[45vmin]"
          style={{ left: `${(i * 37) % 70}%`, top: `${15 + ((i * 29) % 55)}%`, "--spot": c, "--dx": `${i % 2 ? -25 : 25}vw`, "--dy": `${i % 3 ? 15 : -15}vh`, animationDelay: `${i * 0.2}s, 0s` } as React.CSSProperties}
        />
      ))}
      {cones.map((c, i) => {
        const x = cones.length === 1 ? 50 : 15 + (70 / (cones.length - 1)) * i;
        return (
          <span
            key={`c${i}`}
            className="disco-cone absolute top-0 block h-[120vh] w-[60vmin]"
            style={{ left: `${x}%`, marginLeft: "-30vmin", "--beam": c, "--from": `${i % 2 ? 25 : -25}deg`, "--to": `${i % 2 ? -25 : 25}deg`, animationDelay: `${i * 0.3}s, 0s` } as React.CSSProperties}
          />
        );
      })}
      {lasers.map((l, i) => (
        <span
          key={`l${i}`}
          className={`disco-laser absolute block h-[140vh] w-[3px] ${up ? "disco-laser-up bottom-0" : "top-0"}`}
          style={{ left: `${l.x}%`, animationDelay: `${l.delay}s, 0s`, "--from": `${l.from}deg`, "--to": `${l.to}deg`, "--laser": style.lasers!.color } as React.CSSProperties}
        />
      ))}
      {balls.map((b) => (
        <div key={b.x} className="disco-hang absolute top-0 flex flex-col items-center" style={{ left: `${b.x}%` }}>
          <div className={`w-px bg-white/70 ${b.line}`} />
          <div className="disco-ball" style={{ width: b.size, height: b.size, filter: style.ballTint }} />
        </div>
      ))}
    </div>
  );
}
