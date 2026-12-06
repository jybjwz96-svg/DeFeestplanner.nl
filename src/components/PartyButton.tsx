"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const DURATION = 3000;

/** Drie discobollen (positie in % van de breedte, grootte in px). */
const BALLS = [
  { x: 18, size: 54, line: "h-14 sm:h-20" },
  { x: 50, size: 80, line: "h-6 sm:h-10" },
  { x: 82, size: 54, line: "h-14 sm:h-20" },
];

/** Groene lasers: vanaf de bovenkant, zwaaien heen en weer. */
const LASERS = [
  { x: 8, from: -10, to: 40, delay: 0 },
  { x: 30, from: -30, to: 25, delay: 0.3 },
  { x: 50, from: 35, to: -35, delay: 0 },
  { x: 70, from: 30, to: -25, delay: 0.3 },
  { x: 92, from: 10, to: -40, delay: 0 },
];

/**
 * Kleine discolamp linksonder, die meescrollt (zoals het Netlify-logo rechtsonder).
 * Klik erop voor 3 seconden feestmodus: draaiende discobollen en groene lasers.
 * De laag laat klikken door, dus je kunt gewoon verder.
 */
export function PartyButton() {
  const [run, setRun] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!on) return;
    const t = window.setTimeout(() => setOn(false), DURATION);
    return () => window.clearTimeout(t);
  }, [on, run]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setRun((r) => r + 1);
          setOn(true);
        }}
        aria-label="Feestmodus aan (een grapje)"
        title="Feestmodus"
        className="disco-lamp no-print fixed bottom-3 left-3 z-40 grid h-9 w-9 place-items-center rounded-full border border-sand-200 bg-white/90 text-lg shadow-sm backdrop-blur"
      >
        <span aria-hidden>🪩</span>
      </button>

      {on &&
        createPortal(
          <div key={run} className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden>
            <div className="disco-dim absolute inset-0" />
            <div className="disco-spots absolute inset-0" />
            {LASERS.map((l, i) => (
              <span
                key={i}
                className="disco-laser absolute top-0 block h-[140vh] w-[3px]"
                style={{ left: `${l.x}%`, animationDelay: `${l.delay}s, 0s`, "--from": `${l.from}deg`, "--to": `${l.to}deg` } as React.CSSProperties}
              />
            ))}
            {BALLS.map((b) => (
              <div key={b.x} className="disco-hang absolute top-0 flex flex-col items-center" style={{ left: `${b.x}%` }}>
                <div className={`w-px bg-white/70 ${b.line}`} />
                <div className="disco-ball" style={{ width: b.size, height: b.size }} />
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
