"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

const COLORS = [
  "#ff4d4d",
  "#ffb020",
  "#ffe14d",
  "#3ddc84",
  "#3db8ff",
  "#7a5cff",
  "#ff5cc8",
];
const DURATION = 5000;

/**
 * "Klik hier voor feest!": confetti en een paar discobollen over het scherm,
 * die na 5 seconden vanzelf verdwijnen. De laag laat klikken door, dus je kunt gewoon verder.
 */
export function PartyButton() {
  const [run, setRun] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!on) return;
    const t = window.setTimeout(() => setOn(false), DURATION);
    return () => window.clearTimeout(t);
  }, [on, run]);

  const pieces = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 1.2,
        dur: 2.6 + Math.random() * 2,
        size: 6 + Math.random() * 8,
        color: COLORS[i % COLORS.length],
        round: Math.random() > 0.6,
        drift: (Math.random() - 0.5) * 160,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [run],
  );

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setRun((r) => r + 1);
          setOn(true);
        }}
        className="party-rainbow party-pulse inline-block -rotate-2 font-display text-3xl font-black italic tracking-tight transition hover:rotate-0 sm:whitespace-nowrap sm:text-[2.6rem]"
      >
        ✨ Klik hier voor feest! 🎉
      </button>

      {on &&
        createPortal(
          <div
            key={run}
            className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
            aria-hidden
          >
            {/* Discolicht */}
            <div className="party-lights absolute inset-0" />
            {/* Draaiende discostralen */}
            <div className="party-beams absolute left-1/2 top-1/2 h-[220vmax] w-[220vmax]" />
            {/* Discobollen */}
            {[12, 50, 86].map((x, i) => (
              <div
                key={x}
                className="party-ball absolute top-0"
                style={{ left: `${x}%`, animationDelay: `${i * 0.15}s` }}
              >
                <div className="mx-auto h-16 w-px bg-white/70 sm:h-24" />
                <div className="party-ball-spin text-5xl sm:text-7xl">🪩</div>
              </div>
            ))}
            {/* Confetti */}
            {pieces.map((p, i) => (
              <span
                key={i}
                className="party-confetti absolute top-0 block"
                style={
                  {
                    left: `${p.left}%`,
                    width: p.size,
                    height: p.round ? p.size : p.size * 0.45,
                    background: p.color,
                    borderRadius: p.round ? "9999px" : "2px",
                    animationDelay: `${p.delay}s`,
                    animationDuration: `${p.dur}s`,
                    "--drift": `${p.drift}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
