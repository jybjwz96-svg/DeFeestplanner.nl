"use client";

import { useMemo, useState } from "react";
import { CalendarPlus, Loader2, Plus, Trash2 } from "lucide-react";
import type { Reminder, ReminderInput, ReminderKind } from "@/lib/db/accountExtra";
import { SUGGESTED_REMINDERS, shiftDate } from "@/lib/accountAgenda";
import { formatDate } from "@/lib/planner/tasks";
import { ReminderCheck } from "./ReminderCheck";

const KINDS: [ReminderKind, string, string][] = [
  ["inkopen", "🛒", "Inkopen"],
  ["uitnodigingen", "💌", "Uitnodigen"],
  ["reserveren", "📞", "Reserveren"],
  ["voorbereiden", "🎈", "Voorbereiden"],
  ["overig", "📝", "Overig"],
];
const ALERTS: [number, string][] = [
  [0, "Op de dag zelf"],
  [1, "1 dag vooraf"],
  [2, "2 dagen vooraf"],
  [7, "1 week vooraf"],
];
const emojiOf = (k: ReminderKind) => KINDS.find((x) => x[0] === k)?.[1] ?? "📝";

/** Slimme herinneringen: zelf instellen, koppelen aan een feest, in je agenda zetten. */
export function RemindersManager({ initial, plans, preselect, today }: { initial: Reminder[]; plans: { id: string; name: string; date: string | null }[]; preselect: string | null; today: string }) {
  const [list, setList] = useState(initial);
  const [form, setForm] = useState<ReminderInput>({ planId: preselect, title: "", kind: "overig", date: today, time: "", alertDays: 1, done: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showDone, setShowDone] = useState(false);
  const names = useMemo(() => new Map(plans.map((p) => [p.id, p.name])), [plans]);
  const selected = plans.find((p) => p.id === form.planId);

  async function add(input: ReminderInput) {
    setBusy(true);
    setError("");
    const r = await fetch("/api/account/herinneringen", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r?.ok) {
      setError(d.error ?? "Opslaan lukte niet.");
      return false;
    }
    setList((l) => [...l, d.reminder as Reminder].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)));
    return true;
  }
  async function remove(id: string) {
    const r = await fetch(`/api/account/herinneringen/${id}`, { method: "DELETE" }).catch(() => null);
    if (r?.ok) setList((l) => l.filter((x) => x.id !== id));
  }

  const open = list.filter((r) => !r.done);
  const done = list.filter((r) => r.done);
  const weekEnd = shiftDate(today, 7);
  const groups: [string, Reminder[]][] = [
    ["Te laat of vandaag", open.filter((r) => r.date <= today)],
    ["Deze week", open.filter((r) => r.date > today && r.date <= weekEnd)],
    ["Later", open.filter((r) => r.date > weekEnd)],
  ];
  const suggestions = selected?.date
    ? SUGGESTED_REMINDERS.map((s) => ({ ...s, date: shiftDate(selected.date!, s.offset) })).filter((s) => s.date >= today && !list.some((r) => r.planId === selected.id && r.title === s.title))
    : [];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
      <div className="order-2 lg:order-1">
        {groups.map(([label, items]) =>
          items.length ? (
            <section key={label} className="mb-5">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</h2>
              <ul className="mt-2 space-y-2">
                {items.map((r) => (
                  <li key={r.id} className={`card flex items-center gap-3 p-3.5 ${r.date < today ? "border-accent/40" : ""}`}>
                    <ReminderCheck reminder={r} onChange={(x) => setList((l) => l.map((y) => (y.id === x.id ? x : y)))} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">
                        {emojiOf(r.kind)} {r.title}
                      </span>
                      <span className="block text-xs text-ink-muted">
                        {r.date === today ? "Vandaag" : formatDate(r.date, { weekday: "short", day: "numeric", month: "long" })}
                        {r.time && ` · ${r.time}`}
                        {r.planId && names.get(r.planId) && ` · ${names.get(r.planId)}`}
                      </span>
                    </span>
                    <button type="button" onClick={() => remove(r.id)} className="btn btn-ghost btn-sm px-2" aria-label={`${r.title} verwijderen`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null,
        )}
        {!open.length && <p className="rounded-2xl border border-dashed border-sand-300 p-6 text-center text-sm text-ink-soft">Geen openstaande herinneringen. Stel er een in, dan vergeet je niets.</p>}
        {done.length > 0 && (
          <button type="button" onClick={() => setShowDone((x) => !x)} className="btn btn-ghost btn-sm mt-2">
            {showDone ? "Verberg" : "Toon"} gedaan ({done.length})
          </button>
        )}
        {showDone && (
          <ul className="mt-2 space-y-1.5">
            {done.map((r) => (
              <li key={r.id} className="flex items-center gap-3 rounded-xl bg-sand-50 px-3 py-2 text-sm text-ink-muted line-through">
                <ReminderCheck reminder={r} onChange={(x) => setList((l) => l.map((y) => (y.id === x.id ? x : y)))} />
                <span className="flex-1">{r.title}</span>
                <button type="button" onClick={() => remove(r.id)} className="btn btn-ghost btn-sm px-2 no-underline" aria-label="Verwijderen">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {list.length > 0 && (
          <div className="mt-5 rounded-2xl bg-sand-100 p-4 text-sm">
            <a href="/api/account/agenda" className="btn btn-secondary btn-sm">
              <CalendarPlus className="h-4 w-4" /> Zet alles in mijn agenda
            </a>
            <p className="mt-2 text-xs text-ink-soft">Je telefoon geeft dan op het gekozen moment een seintje. We sturen geen e-mail. Nieuwe herinneringen toegevoegd? Tik nog een keer.</p>
          </div>
        )}
      </div>

      <form
        className="card order-1 space-y-4 p-4 lg:sticky lg:top-24 lg:order-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await add(form)) setForm((f) => ({ ...f, title: "", time: "" }));
        }}
      >
        <h2 className="font-sans text-lg font-semibold tracking-normal">Nieuwe herinnering</h2>
        <div>
          <label htmlFor="hr-feest" className="label">
            Bij welk feest? (optioneel)
          </label>
          <select id="hr-feest" className="input" value={form.planId ?? ""} onChange={(e) => setForm((f) => ({ ...f, planId: e.target.value || null }))}>
            <option value="">Geen specifiek feest</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        {suggestions.length > 0 && (
          <div>
            <p className="label">Snel toevoegen voor {selected!.name}</p>
            <ul className="mt-1 space-y-1.5">
              {suggestions.map((s) => (
                <li key={s.title}>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => add({ planId: selected!.id, title: s.title, kind: s.kind, date: s.date, time: "", alertDays: 1, done: false })}
                    className="flex w-full items-center gap-2 rounded-xl border border-sand-200 bg-white px-3 py-2 text-left text-sm hover:border-accent"
                  >
                    <Plus className="h-4 w-4 shrink-0 text-accent" />
                    <span className="flex-1">{s.title}</span>
                    <span className="text-xs text-ink-muted">{formatDate(s.date, { day: "numeric", month: "short" })}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <label htmlFor="hr-titel" className="label">
            Waar moet je aan denken?
          </label>
          <input id="hr-titel" className="input" maxLength={120} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Bijv. taart bestellen bij de bakker" />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Soort">
          {KINDS.map(([k, emoji, label]) => (
            <button key={k} type="button" onClick={() => setForm((f) => ({ ...f, kind: k }))} aria-pressed={form.kind === k} className={`chip ${form.kind === k ? "border-ink bg-ink text-white" : "border-sand-200 bg-white"}`}>
              {emoji} {label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-[1fr_7rem] gap-2">
          <div>
            <label htmlFor="hr-datum" className="label">
              Datum
            </label>
            <input id="hr-datum" type="date" className="input" required value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
          </div>
          <div>
            <label htmlFor="hr-tijd" className="label">
              Tijd
            </label>
            <input id="hr-tijd" type="time" className="input" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
          </div>
        </div>
        <div>
          <label htmlFor="hr-moment" className="label">
            Seintje in je agenda
          </label>
          <select id="hr-moment" className="input" value={form.alertDays} onChange={(e) => setForm((f) => ({ ...f, alertDays: Number(e.target.value) }))}>
            {ALERTS.map(([n, l]) => (
              <option key={n} value={n}>
                {l}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-accent-soft px-3 py-2 text-sm text-accent-dark">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || !form.title.trim()} className="btn btn-primary w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Bewaar herinnering
        </button>
      </form>
    </div>
  );
}
