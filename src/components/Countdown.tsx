"use client";

import { useEffect, useState } from "react";
import { daysBetween, todayIso } from "@/lib/planner/tasks";

/** Tekst bij de aftelklok, bijv. "Nog 12 dagen tot het feest!". Los te testen. */
export function countdownText(days: number): { big: string; small: string } {
  if (days > 1) return { big: String(days), small: "dagen tot het feest" };
  if (days === 1) return { big: "1", small: "dag tot het feest. Morgen is het zover!" };
  if (days === 0) return { big: "🎉", small: "Vandaag is het feest!" };
  return { big: "✓", small: "Het feest is geweest. Hopelijk was het top!" };
}

/** Grote aftelklok. Rekent in de browser, zodat "vandaag" altijd klopt. */
export function Countdown({ date, className = "", compact = false }: { date: string | null; className?: string; compact?: boolean }) {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayIso()), []);
  if (!date || !today) return null;
  const t = countdownText(daysBetween(today, date));
  // Compact: één regel, zodat de keuzes eronder zonder scrollen in beeld blijven.
  if (compact)
    return (
      <p className={`rounded-xl bg-accent-soft px-3 py-2 text-center text-sm text-accent-dark ${className}`} aria-live="polite">
        {/^\d+$/.test(t.big) ? "Nog " : ""}
        <span className="font-display text-lg font-semibold tabular-nums">{t.big}</span> {t.small}
      </p>
    );
  return (
    <div className={`rounded-2xl bg-accent-soft px-5 py-3 text-center text-accent-dark ${className}`} aria-live="polite">
      {/^\d+$/.test(t.big) && <p className="text-xs font-semibold uppercase tracking-wider">Nog</p>}
      <p className="font-display text-4xl font-semibold tabular-nums leading-tight">{t.big}</p>
      <p className="text-xs">{t.small}</p>
    </div>
  );
}
