"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CloudUpload, Loader2 } from "lucide-react";
import type { PlanInput } from "@/lib/types";
import type { BoardItem } from "./ChecklistBoard";

/**
 * Bewaar de lokale checklist als planning in de database. Daarna krijg je een eigen
 * dashboard met tijdlijn, takenlijst, deellinks en PDF-export.
 */
export function SavePlanPanel({
  input,
  lines,
  customCategories,
  activities = [],
  onSaved,
}: {
  input: PlanInput;
  lines: BoardItem[];
  customCategories: string[];
  activities?: string[];
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [name, setName] = useState(input.name);
  // Naam van het feest gewijzigd (bijv. een nieuwe naam van de assistent)? Dan hier ook bijwerken.
  useEffect(() => setName(input.name), [input.name]);
  const [date, setDate] = useState(input.date ?? "");
  const [organizer, setOrganizer] = useState(input.organizer ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Geef je feest een naam.");
    if (!lines.some((l) => l.status !== "niet_nodig")) return setError("Zet minimaal één artikel op je lijst.");
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { ...input, name: name.trim(), date: date || null, organizer: organizer.trim() },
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
      setError(err instanceof Error ? err.message : "Opslaan is niet gelukt.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-3">
      <div>
        <label htmlFor="sp-naam" className="label">
          Naam van je feest
        </label>
        <input id="sp-naam" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
      </div>
      <div>
        <label htmlFor="sp-wie" className="label">
          Jouw naam <span className="font-normal text-ink-muted">(mag je leeg laten)</span>
        </label>
        <input id="sp-wie" className="input" value={organizer} onChange={(e) => setOrganizer(e.target.value)} maxLength={60} autoComplete="given-name" />
        <p className="mt-1 text-xs text-ink-muted">Alleen zichtbaar voor de beheerder van De Feestplanners, niet voor je gasten.</p>
      </div>
      <div>
        <label htmlFor="sp-datum" className="label">
          Feestdatum
        </label>
        <input id="sp-datum" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        <p className="mt-1 text-xs text-ink-muted">De tijdlijn rekent terug vanaf deze datum. Mag ook later.</p>
      </div>
      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-2 text-xs text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
        </p>
      )}
      <button className="btn btn-primary w-full py-3" disabled={saving}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CloudUpload className="h-4 w-4" />} Maak er mijn planning van
      </button>
      <p className="text-xs leading-relaxed text-ink-muted">Je krijgt een eigen dashboard met tijdlijn, takenlijst, deellinks voor helpers en PDF-export. Geen account nodig.</p>
    </form>
  );
}
