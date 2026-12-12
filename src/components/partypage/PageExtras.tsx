"use client";

import { useEffect, useState } from "react";
import { Share2 } from "lucide-react";
import { countdownText } from "@/components/Countdown";
import { daysBetween, todayIso } from "@/lib/planner/tasks";

/** Aftelklok in de kleur van de pagina (rekent in de browser, zodat "vandaag" klopt). */
export function PageCountdown({ date, accent, onDark }: { date: string; accent: string; onDark: boolean }) {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayIso()), []);
  if (!today) return null;
  const t = countdownText(daysBetween(today, date));
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold shadow-sm backdrop-blur ${onDark ? "bg-white/90" : "bg-white/80"}`} style={{ color: accent }}>
      {/^\d+$/.test(t.big) ? (
        <>
          Nog <span className="font-display text-lg tabular-nums">{t.big}</span> {t.small.replace(" tot het feest", "")}
        </>
      ) : (
        <>
          {t.big} {t.small}
        </>
      )}
    </span>
  );
}

/** Gasten delen de pagina zelf door (telefoonmenu, anders WhatsApp). */
export function ShareThisPage({ title, accent }: { title: string; accent: string }) {
  async function share() {
    const url = window.location.href.split("?")[0];
    if (navigator.share) {
      await navigator.share({ title, text: `🎉 ${title}`, url }).catch(() => null);
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`🎉 ${title}: ${url}`)}`, "_blank", "noopener");
  }
  return (
    <button type="button" onClick={share} className="btn btn-ghost" style={{ color: accent }}>
      <Share2 className="h-4 w-4" /> Deel deze pagina
    </button>
  );
}
