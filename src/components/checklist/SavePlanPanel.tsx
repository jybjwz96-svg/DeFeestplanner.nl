"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CalendarDays, CloudUpload, Loader2, Pencil, Users } from "lucide-react";
import type { PlanInput } from "@/lib/types";
import type { BoardItem } from "./ChecklistBoard";
import { longDate } from "@/lib/holidayDate";
import { errorText } from "@/lib/errorText";

type SaveArgs = {
  input: PlanInput;
  lines: BoardItem[];
  customCategories: string[];
  activities?: string[];
  onSaved?: () => void;
};

/**
 * Bewaar de lokale checklist als planning. Gedeeld door het opslaanvak en de
 * Opslaan-knop in de zwevende balk, zodat opslaan overal één tik is.
 */
export function useSavePlan({ input, lines, customCategories, activities = [], onSaved }: SaveArgs) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = useCallback(
    async (overrides: Partial<PlanInput> = {}) => {
      const merged = { ...input, ...overrides };
      const name = (merged.name ?? "").trim();
      if (name.length < 2) return setError("Geef je feest een naam.");
      if (!lines.some((l) => l.status !== "niet_nodig")) return setError("Zet minimaal één artikel op je lijst.");
      setSaving(true);
      setError(null);
      try {
        const res = await fetch("/api/plans", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: { ...merged, name, date: merged.date || null, organizer: (merged.organizer ?? "").trim() },
            lines: lines.map(({ key: _k, ...l }) => l),
            customCategories,
            activities,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "Opslaan is niet gelukt. Probeer het opnieuw.");
        onSaved?.();
        router.push(`/planning/${data.id}?nieuw=1`);
      } catch (err) {
        setError(errorText(err, "Opslaan is niet gelukt."));
        setSaving(false);
      }
    },
    [input, lines, customCategories, activities, onSaved, router],
  );

  return { save, saving, error, setError };
}

/**
 * Opslaanvak: één knop. Naam en datum komen van wat je al hebt ingevuld;
 * aanpassen kan onder "Naam of datum aanpassen".
 */
export function SavePlanPanel(props: SaveArgs) {
  const { input } = props;
  const { save, saving, error } = useSavePlan(props);
  const [name, setName] = useState(input.name);
  // Naam of datum elders gewijzigd (snelstart, datumvak, assistent)? Dan hier ook bijwerken.
  useEffect(() => setName(input.name), [input.name]);
  const [date, setDate] = useState(input.date ?? "");
  useEffect(() => setDate(input.date ?? ""), [input.date]);
  const [organizer, setOrganizer] = useState(input.organizer ?? "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save({ name, date: date || null, organizer });
      }}
      className="space-y-3"
    >
      <div>
        <p className="font-display text-lg font-semibold leading-tight">{name || "Jouw feest"}</p>
        <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" /> {date ? longDate(date) : "Datum volgt"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> {input.guests} gasten
          </span>
        </p>
      </div>
      <details className="group rounded-xl border border-sand-200 px-3 py-2 text-sm">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 font-medium text-ink-soft">
          <Pencil className="h-3.5 w-3.5" /> Naam of datum aanpassen
        </summary>
        <div className="mt-3 space-y-3">
          <div>
            <label htmlFor="sp-naam" className="label">
              Naam van je feest
            </label>
            <input id="sp-naam" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
          </div>
          <div>
            <label htmlFor="sp-datum" className="label">
              Feestdatum
            </label>
            <input id="sp-datum" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            <p className="mt-1 text-xs text-ink-muted">De tijdlijn rekent terug vanaf deze datum. Mag ook later.</p>
          </div>
          <div>
            <label htmlFor="sp-wie" className="label">
              Jouw naam <span className="font-normal text-ink-muted">(mag je leeg laten)</span>
            </label>
            <input id="sp-wie" className="input" value={organizer} onChange={(e) => setOrganizer(e.target.value)} maxLength={60} autoComplete="given-name" />
            <p className="mt-1 text-xs text-ink-muted">Alleen zichtbaar voor de beheerder van De Feestplanners, niet voor je gasten.</p>
          </div>
        </div>
      </details>
      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-2 text-xs text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
        </p>
      )}
      <button className="btn btn-primary w-full py-3" disabled={saving}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CloudUpload className="h-4 w-4" />} Maak er mijn planning van
      </button>
      <p className="text-xs leading-relaxed text-ink-muted">Je krijgt een eigen overzicht met tijdlijn, takenlijst, deellinks voor helpers en PDF. Geen account nodig.</p>
    </form>
  );
}
