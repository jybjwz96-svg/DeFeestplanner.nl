"use client";

import { useEffect, useState } from "react";
import { Check, Clock, Copy, Plus, RotateCcw, Trash2 } from "lucide-react";
import { type ScheduleRow, defaultSchedule, isTime, newId, parseTime, scheduleText, shiftStart, sortRows } from "@/lib/draaiboek";

interface Saved {
  start: string;
  rows: ScheduleRow[];
}

/**
 * Draaiboek voor de feestdag: tijden, wat er gebeurt en wie het doet.
 * Begint met een voorstel voor dit soort feest; alles is aan te passen en wordt in deze browser bewaard.
 */
export function Draaiboek({ storageKey, partySlug, title, readOnly = false }: { storageKey: string; partySlug?: string | null; title: string; readOnly?: boolean }) {
  const key = `fp:draaiboek:${storageKey}`;
  const [state, setState] = useState<Saved>(() => defaultSchedule(partySlug));
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState({ time: "", title: "", who: "" });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const s = JSON.parse(raw) as Saved;
        if (s && isTime(s.start) && Array.isArray(s.rows)) setState(s);
      }
    } catch {
      /* geen opslag of kapotte gegevens: voorstel gebruiken */
    }
    setLoaded(true);
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* opslag vol of uit */
    }
  }, [state, loaded, key]);

  const rows = sortRows(state.rows, state.start);
  const done = rows.filter((r) => r.done).length;
  const text = scheduleText(title, rows, state.start);
  const patch = (id: string, p: Partial<ScheduleRow>) => setState((s) => ({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, ...p } : r)) }));

  const add = () => {
    if (!draft.title.trim()) return;
    const time = parseTime(draft.time) ?? state.start;
    setState((s) => ({ ...s, rows: [...s.rows, { id: newId(), time, title: draft.title.trim().slice(0, 140), who: draft.who.trim().slice(0, 40), done: false }] }));
    setDraft({ time: "", title: "", who: "" });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-sans text-xl font-semibold tracking-normal">
            <Clock className="h-5 w-5 text-accent" /> Draaiboek voor de dag zelf
          </h2>
          <p className="mt-0.5 text-sm text-ink-soft">Wat gebeurt er hoe laat, en wie doet wat. Pas de begintijd aan en alles schuift mee.</p>
        </div>
        {!readOnly && (
          <label className="flex items-center gap-2 text-sm font-medium">
            Gasten komen om
            <TimeField className="input w-24 text-center font-semibold" value={state.start} onCommit={(v) => setState((s) => ({ start: v, rows: shiftStart(s.rows, s.start, v) }))} label="Begintijd van het feest" />
          </label>
        )}
      </div>

      <ol className="card divide-y divide-sand-100">
        {rows.map((r) => (
          <li key={r.id} className={`flex items-start gap-3 px-4 py-2.5 ${r.time === state.start ? "bg-accent-soft/30" : ""}`}>
            <button
              type="button"
              role="checkbox"
              aria-checked={r.done}
              aria-label={`${r.title} ${r.done ? "niet meer afvinken" : "afvinken"}`}
              onClick={() => patch(r.id, { done: !r.done })}
              className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition ${r.done ? "border-sage bg-sage text-white" : "border-sand-400 bg-white hover:border-sage"}`}
            >
              {r.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            </button>
            {readOnly ? (
              <span className="w-12 shrink-0 pt-0.5 font-semibold tabular-nums">{r.time}</span>
            ) : (
              <TimeField value={r.time} onCommit={(v) => patch(r.id, { time: v })} label={`Tijd voor ${r.title}`} className="w-14 shrink-0 rounded-lg bg-transparent px-1 py-0.5 text-sm font-semibold tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent/30" />
            )}
            <div className={`min-w-0 flex-1 ${r.done ? "text-ink-muted line-through" : ""}`}>
              {readOnly ? (
                <p className="text-sm">{r.title}</p>
              ) : (
                <textarea rows={1} value={r.title} maxLength={140} onChange={(e) => patch(r.id, { title: e.target.value.replace(/\n/g, " ") })} className="block w-full resize-none rounded-lg bg-transparent px-1 py-0.5 text-sm [field-sizing:content] focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent/30" aria-label="Wat gebeurt er" />
              )}
              {readOnly ? (
                r.who && <p className="text-xs text-ink-muted">{r.who}</p>
              ) : (
                <input value={r.who} maxLength={40} placeholder="Wie?" onChange={(e) => patch(r.id, { who: e.target.value })} className="w-full rounded-lg bg-transparent px-1 text-xs text-ink-muted placeholder:text-ink-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent/30" aria-label={`Wie doet: ${r.title}`} />
              )}
            </div>
            {!readOnly && (
              <button type="button" onClick={() => setState((s) => ({ ...s, rows: s.rows.filter((x) => x.id !== r.id) }))} className="rounded-full p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger" aria-label={`${r.title} verwijderen`}>
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </li>
        ))}
        {rows.length === 0 && <li className="px-4 py-6 text-center text-sm text-ink-muted">Nog niets gepland. Voeg hieronder iets toe.</li>}
      </ol>

      {!readOnly && (
        <form
          className="card grid grid-cols-[5rem_1fr] gap-2 p-3 sm:grid-cols-[5.5rem_1fr_10rem_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <input className="input text-center" inputMode="numeric" placeholder="16:00" maxLength={5} value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} aria-label="Tijd" />
          <input className="input" placeholder="Bijv. Taart aansnijden" maxLength={140} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} aria-label="Wat gebeurt er" />
          <input className="input col-span-2 sm:col-span-1" placeholder="Wie? (optioneel)" maxLength={40} value={draft.who} onChange={(e) => setDraft({ ...draft, who: e.target.value })} aria-label="Wie" />
          <button className="btn btn-primary col-span-2 sm:col-span-1" disabled={!draft.title.trim()}>
            <Plus className="h-4 w-4" /> Toevoegen
          </button>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-auto text-xs text-ink-muted tabular-nums">
          {done}/{rows.length} afgevinkt · bewaard in deze browser
        </span>
        <a className="btn btn-secondary btn-sm" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
          💬 Deel via WhatsApp
        </a>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              /* klembord niet beschikbaar */
            }
          }}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Gekopieerd" : "Kopieer"}
        </button>
        {!readOnly && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (window.confirm("Je eigen draaiboek wissen en opnieuw beginnen met het voorstel?")) setState(defaultSchedule(partySlug));
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Opnieuw
          </button>
        )}
      </div>
    </div>
  );
}

/** Tijdveld dat overal 24 uur toont ("16:15"); typen mag ook als 1615 of 16.15. */
function TimeField({ value, onCommit, label, className }: { value: string; onCommit: (v: string) => void; label: string; className: string }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const commit = () => {
    const v = parseTime(text);
    if (v && v !== value) onCommit(v);
    else setText(value);
  };
  return (
    <input
      inputMode="numeric"
      maxLength={5}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
      aria-label={label}
      className={className}
    />
  );
}
