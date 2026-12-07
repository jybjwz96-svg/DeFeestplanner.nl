"use client";

import { useEffect, useRef, useState } from "react";
import { holidayDate } from "@/lib/holidayDate";
import { useRouter } from "next/navigation";
import { ArrowRight, Zap } from "lucide-react";

/**
 * Snelstart: kies alleen het feest, de datum en het aantal gasten. De planner vult de rest
 * (lijst, aantallen, tijdlijn) zelf in; alles is daarna nog aan te passen.
 */
export function QuickStart({ parties }: { parties: { slug: string; name: string; defaultGuests: number }[] }) {
  const router = useRouter();
  const [slug, setSlug] = useState(parties[0]?.slug ?? "");
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState<number | "">("");
  // Kerst, Pasen, Oud en Nieuw e.d.: datum alvast invullen. Een zelf gekozen datum blijft staan.
  const suggested = useRef("");
  useEffect(() => {
    const h = holidayDate(slug)?.date ?? "";
    const prev = suggested.current;
    setDate((d) => (d === "" || d === prev ? h : d));
    suggested.current = h;
  }, [slug]);

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug) return;
    const q = new URLSearchParams();
    if (guests) q.set("gasten", String(guests));
    if (date) q.set("datum", date);
    const qs = q.toString();
    router.push(`/feesten/${slug}${qs ? `?${qs}` : ""}#checklist`);
  };
  const placeholder = parties.find((p) => p.slug === slug)?.defaultGuests ?? 25;

  return (
    <form onSubmit={go} className="card grid grid-cols-2 gap-3 p-5 sm:grid-cols-[1.3fr_1fr_0.8fr_auto] sm:items-end sm:gap-4 sm:p-6">
      <div className="col-span-2 sm:col-span-4">
        <p className="flex items-center gap-2 font-semibold">
          <Zap className="h-4 w-4 text-accent" /> Snelstart in 3 keuzes
        </p>
        <p className="text-sm text-ink-soft">Wij vullen de rest in: de lijst, aantallen en tijdlijn. Daarna kun je alles nog aanpassen.</p>
      </div>
      <div className="col-span-2 sm:col-span-1">
        <label className="label" htmlFor="qs-feest">
          Welk feest?
        </label>
        <select id="qs-feest" className="input" value={slug} onChange={(e) => setSlug(e.target.value)}>
          {parties.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="qs-datum">
          Wanneer?
        </label>
        <input id="qs-datum" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="qs-gasten">
          Hoeveel gasten?
        </label>
        <input
          id="qs-gasten"
          type="number"
          min={1}
          max={2000}
          inputMode="numeric"
          className="input"
          placeholder={String(placeholder)}
          value={guests}
          onChange={(e) => setGuests(e.target.value ? Math.max(1, Math.min(2000, Math.round(Number(e.target.value)) || 1)) : "")}
        />
      </div>
      <button className="btn btn-primary col-span-2 sm:col-span-1">
        Maak mijn planning <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
