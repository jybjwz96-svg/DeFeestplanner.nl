"use client";

import { useEffect, useState } from "react";
import { Check, Copy, MessageCircle, Plus, RotateCcw, Shuffle, X } from "lucide-react";
import { cleanNames, drawLots, encodeTicket, ticketMessage, validateDraw, type LotEvent } from "@/lib/lootjes";

const STORE = "fp_lootjes";

interface Saved {
  event: LotEvent;
  links: { name: string; url: string; message: string }[];
}

export function LootjesMaker() {
  const [title, setTitle] = useState("Sinterklaas");
  const [budget, setBudget] = useState("");
  const [date, setDate] = useState("");
  const [names, setNames] = useState<string[]>(["", "", ""]);
  const [exclusions, setExclusions] = useState<[string, string][]>([]);
  const [exA, setExA] = useState("");
  const [exB, setExB] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Saved | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) setResult(JSON.parse(raw) as Saved);
    } catch {
      /* geen opslag */
    }
  }, []);

  const clean = cleanNames(names);
  const validEx = exclusions.filter(([a, b]) => clean.includes(a) && clean.includes(b));

  const draw = () => {
    const problem = validateDraw(clean, validEx);
    if (problem) {
      setError(problem);
      return;
    }
    const map = drawLots(clean, validEx)!;
    const event: LotEvent = { title: title.trim() || "ons feest", budget: budget.trim(), date };
    const origin = window.location.origin;
    const links = clean.map((name) => {
      const ticket = { ...event, giver: name, receiver: map.get(name)! };
      const url = `${origin}/lootjes/bekijk#${encodeTicket(ticket)}`;
      return { name, url, message: ticketMessage(ticket, url) };
    });
    const saved = { event, links };
    setResult(saved);
    setError("");
    try {
      localStorage.setItem(STORE, JSON.stringify(saved));
    } catch {
      /* geen opslag */
    }
  };

  const reset = () => {
    if (!window.confirm("Opnieuw beginnen? De huidige lootjes zijn dan niet meer terug te halen op dit apparaat.")) return;
    setResult(null);
    try {
      localStorage.removeItem(STORE);
    } catch {
      /* geen opslag */
    }
  };

  const copy = async (name: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(name);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      /* klembord niet beschikbaar */
    }
  };

  if (result) {
    return (
      <div className="card p-5 sm:p-7">
        <p className="eyebrow">De lootjes zijn getrokken</p>
        <h2 className="mt-1 text-2xl font-semibold">Stuur iedereen zijn eigen linkje</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Elke link laat alleen aan die persoon zien wie hij heeft getrokken. Stuur ze één voor één via WhatsApp (in een privéberichtje, niet in de groep). Open zelf alleen je eigen link, anders weet je het geheim!
        </p>
        <ul className="mt-5 divide-y divide-sand-100">
          {result.links.map((l) => (
            <li key={l.name} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span className="font-semibold">{l.name}</span>
              <span className="flex gap-2">
                <a className="btn btn-primary btn-sm" href={`https://wa.me/?text=${encodeURIComponent(l.message)}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => copy(l.name, l.message)}>
                  {copied === l.name ? <Check className="h-4 w-4 text-sage" /> : <Copy className="h-4 w-4" />} {copied === l.name ? "Gekopieerd" : "Kopieer"}
                </button>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-ink-muted">De linkjes blijven op dit apparaat bewaard, zodat je ze later nog eens kunt sturen.</p>
        <button type="button" className="btn btn-ghost mt-3" onClick={reset}>
          <RotateCcw className="h-4 w-4" /> Nieuwe trekking
        </button>
      </div>
    );
  }

  return (
    <form
      className="card space-y-6 p-5 sm:p-7"
      onSubmit={(e) => {
        e.preventDefault();
        draw();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="l-titel">
            Waarvoor?
          </label>
          <input id="l-titel" className="input" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="Sinterklaas" />
        </div>
        <div>
          <label className="label" htmlFor="l-budget">
            Bedrag <span className="font-normal text-ink-muted">(optioneel)</span>
          </label>
          <input id="l-budget" className="input" value={budget} maxLength={30} onChange={(e) => setBudget(e.target.value)} placeholder="Bijvoorbeeld 20 euro" />
        </div>
        <div>
          <label className="label" htmlFor="l-datum">
            Datum <span className="font-normal text-ink-muted">(optioneel)</span>
          </label>
          <input id="l-datum" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>

      <fieldset>
        <legend className="label">Wie doen er mee?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {names.map((n, i) => (
            <div key={i} className="flex gap-2">
              <input
                className="input"
                value={n}
                maxLength={40}
                aria-label={`Naam ${i + 1}`}
                placeholder={`Naam ${i + 1}`}
                onChange={(e) => setNames((list) => list.map((x, j) => (j === i ? e.target.value : x)))}
              />
              {names.length > 3 && (
                <button type="button" className="btn btn-ghost px-2" aria-label={`Naam ${i + 1} verwijderen`} onClick={() => setNames((list) => list.filter((_, j) => j !== i))}>
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={() => setNames((list) => [...list, ""])} disabled={names.length >= 60}>
          <Plus className="h-4 w-4" /> Naam toevoegen
        </button>
      </fieldset>

      {clean.length >= 3 && (
        <fieldset>
          <legend className="label">
            Wie mogen elkaar niet trekken? <span className="font-normal text-ink-muted">(optioneel, bijv. partners)</span>
          </legend>
          <div className="flex flex-wrap items-center gap-2">
            <select className="input w-auto" value={exA} onChange={(e) => setExA(e.target.value)} aria-label="Eerste persoon">
              <option value="">Kies…</option>
              {clean.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            <span className="text-sm text-ink-muted">en</span>
            <select className="input w-auto" value={exB} onChange={(e) => setExB(e.target.value)} aria-label="Tweede persoon">
              <option value="">Kies…</option>
              {clean.filter((n) => n !== exA).map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={!exA || !exB || exA === exB}
              onClick={() => {
                setExclusions((x) => [...x, [exA, exB]]);
                setExA("");
                setExB("");
              }}
            >
              <Plus className="h-4 w-4" /> Toevoegen
            </button>
          </div>
          {validEx.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {validEx.map(([a, b], i) => (
                <li key={`${a}-${b}-${i}`} className="chip">
                  {a} ↔ {b}
                  <button type="button" aria-label={`Uitzondering ${a} en ${b} verwijderen`} onClick={() => setExclusions((x) => x.filter((p) => !(p[0] === a && p[1] === b)))}>
                    <X className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>
      )}

      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button type="submit" className="btn btn-primary w-full py-3 text-base">
        <Shuffle className="h-4 w-4" /> Trek de lootjes
      </button>
    </form>
  );
}
