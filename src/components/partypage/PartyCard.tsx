import type { ReactNode } from "react";
import { Clock, MapPin, Navigation } from "lucide-react";
import type { PartyPageData } from "@/lib/db/accountExtra";
import { pageTheme } from "@/lib/partyPageTheme";
import { formatDate } from "@/lib/planner/tasks";

/**
 * De feestpagina als "visitekaartje": grote kop met foto of kleur en emoji, een datumkaartje,
 * tijd en plek, knoppen, en daaronder (optioneel) het verhaal, programma en praktische info.
 * Dezelfde kaart wordt gebruikt op de gastenpagina en als live voorbeeld in de editor.
 */
export function PartyCard({
  data,
  fallbackTitle,
  date,
  coverUrl,
  actions,
  countdown,
  preview = false,
}: {
  data: PartyPageData;
  fallbackTitle: string;
  date: string | null;
  coverUrl: string | null;
  actions?: ReactNode;
  countdown?: ReactNode;
  preview?: boolean;
}) {
  const t = pageTheme(data.theme);
  const title = data.title.trim() || fallbackTitle;
  const program = data.program.filter((p) => p.text.trim());
  const dark = t.ink === "#FFFFFF";

  return (
    <article className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_60px_-25px_rgba(43,36,32,0.35)]">
      {/* Kop */}
      <header className="relative isolate overflow-hidden text-center" style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})`, color: t.ink }}>
        {coverUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverUrl} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />
          </>
        ) : (
          <Confetti color={t.accent} />
        )}
        <div className={`px-6 ${preview ? "pb-8 pt-10" : "pb-12 pt-14 sm:pb-16 sm:pt-20"} ${coverUrl ? "text-white" : ""}`}>
          {!coverUrl && data.emoji && (
            <p className={`${preview ? "text-5xl" : "text-6xl sm:text-7xl"} drop-shadow-sm`} aria-hidden>
              {data.emoji}
            </p>
          )}
          {data.intro.trim() && <p className={`mt-3 text-xs font-bold uppercase tracking-[0.2em] ${coverUrl ? "text-white/90" : ""}`} style={coverUrl ? undefined : { color: t.accent }}>{data.intro}</p>}
          <h1 className={`mx-auto mt-2 max-w-xl font-display font-semibold leading-[1.05] ${preview ? "text-3xl" : "text-4xl sm:text-6xl"} ${coverUrl ? "drop-shadow-md" : ""}`}>{title}</h1>
          {countdown && <div className="mt-5 flex justify-center">{countdown}</div>}
        </div>
      </header>

      {/* Wanneer en waar */}
      <div className="relative px-5 sm:px-8">
        <div className="-mt-7 flex items-stretch gap-3 rounded-3xl bg-white p-3 shadow-lg ring-1 ring-black/5">
          {date ? (
            <div className="grid w-20 shrink-0 place-items-center rounded-2xl py-2 text-center" style={{ background: t.soft, color: t.text }}>
              <span className="text-[11px] font-bold uppercase tracking-wider">{formatDate(date, { month: "short" }).replace(".", "")}</span>
              <span className="font-display text-3xl font-semibold leading-none">{formatDate(date, { day: "numeric" })}</span>
              <span className="text-[11px] font-semibold">{formatDate(date, { weekday: "short" }).replace(".", "")}</span>
            </div>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 py-1 text-sm text-ink">
            {date && <p className="font-semibold">{formatDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>}
            {data.time && (
              <p className="flex items-center gap-1.5 text-ink-soft">
                <Clock className="h-4 w-4 shrink-0" style={{ color: t.text }} />
                {data.time}
                {data.endTime && ` – ${data.endTime}`} uur
              </p>
            )}
            {data.location.trim() && (
              <p className="flex items-start gap-1.5 text-ink-soft">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: t.text }} />
                <span className="min-w-0 break-words">{data.location}</span>
              </p>
            )}
            {!date && !data.time && !data.location.trim() && <p className="text-ink-muted">Datum, tijd en plek volgen nog.</p>}
          </div>
        </div>
        {data.location.trim() && !preview && (
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.location)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline"
            style={{ color: t.text }}
          >
            <Navigation className="h-3.5 w-3.5" /> Route plannen
          </a>
        )}
      </div>

      {/* Knoppen */}
      {actions && <div className="mt-5 px-5 sm:px-8">{actions}</div>}

      {/* Meer info */}
      <div className="space-y-6 px-5 pb-8 pt-6 sm:px-8">
        {data.description.trim() && <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">{data.description}</p>}

        {program.length > 0 && (
          <section>
            <h2 className="font-display text-xl font-semibold">Programma</h2>
            <ol className="mt-3 space-y-2">
              {program.map((p, i) => (
                <li key={i} className="flex items-center gap-3 rounded-2xl px-3 py-2.5" style={{ background: t.soft }}>
                  <span className="w-14 shrink-0 text-center font-semibold tabular-nums" style={{ color: t.text }}>
                    {p.time || "•"}
                  </span>
                  <span className="text-ink">{p.text}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {data.practical.trim() && (
          <section className="rounded-2xl border-2 border-dashed p-4" style={{ borderColor: t.from === "#22264A" ? "#E9B94966" : t.to }}>
            <h2 className="font-sans text-base font-semibold tracking-normal">💡 Goed om te weten</h2>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{data.practical}</p>
          </section>
        )}
      </div>
    </article>
  );
}

/** Vrolijke stipjes en streepjes op de kop (puur decoratie, geen afbeelding nodig). */
function Confetti({ color }: { color: string }) {
  const bits = [
    [8, 18, 0], [18, 70, 30], [30, 30, 60], [44, 82, 15], [58, 14, 80], [70, 60, 45], [82, 26, 20], [90, 74, 70], [14, 48, 50], [64, 88, 10], [38, 8, 35], [76, 42, 65],
  ];
  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
      {bits.map(([x, y, r], i) => (
        <span
          key={i}
          className={i % 3 === 0 ? "absolute h-2.5 w-2.5 rounded-full" : "absolute h-1.5 w-4 rounded-full"}
          style={{ left: `${x}%`, top: `${y}%`, transform: `rotate(${r}deg)`, background: color, opacity: i % 2 ? 0.35 : 0.55 }}
        />
      ))}
    </div>
  );
}
