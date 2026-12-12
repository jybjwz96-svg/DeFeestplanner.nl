"use client";

import { useState } from "react";
import { Check, Copy, Loader2, MessageCircle, RefreshCw, Sparkles } from "lucide-react";
import { TEXT_KINDS, type TextKind, type TextResult, type TextTone } from "@/lib/textKinds";
import { errorText } from "@/lib/errorText";

const TONES: { id: TextTone; label: string }[] = [
  { id: "lief", label: "Lief" },
  { id: "grappig", label: "Grappig" },
  { id: "netjes", label: "Netjes" },
];

export function TextHelper({ initialKind = "sinterklaasgedicht" }: { initialKind?: TextKind }) {
  const [kind, setKind] = useState<TextKind>(initialKind);
  const [forWhom, setForWhom] = useState("");
  const [details, setDetails] = useState("");
  const [gift, setGift] = useState("");
  const [tone, setTone] = useState<TextTone>(initialKind === "sinterklaasgedicht" ? "grappig" : "lief");
  const [result, setResult] = useState<TextResult | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const write = async () => {
    if (!forWhom.trim()) {
      setError("Vul in voor wie de tekst is.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/teksten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, forWhom, details, tone, gift }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Er ging iets mis.");
      setResult(data);
      setText(data.text);
    } catch (e) {
      setError(errorText(e, "Er ging iets mis. Probeer het opnieuw."));
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* klembord niet beschikbaar */
    }
  };

  const chip = (on: boolean) => `rounded-xl border p-3 text-left text-sm transition ${on ? "border-accent bg-accent-soft/50 ring-2 ring-accent/30" : "border-sand-200 bg-white hover:border-sand-400"}`;

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
      <form
        className="card space-y-5 p-5 sm:p-7"
        onSubmit={(e) => {
          e.preventDefault();
          write();
        }}
      >
        <fieldset>
          <legend className="label">Wat wil je schrijven?</legend>
          <div className="grid grid-cols-2 gap-2">
            {TEXT_KINDS.map((k) => (
              <button key={k.id} type="button" aria-pressed={kind === k.id} className={chip(kind === k.id)} onClick={() => setKind(k.id)}>
                <span className="block font-semibold">
                  {k.emoji} {k.label}
                </span>
                <span className="block text-xs text-ink-muted">{k.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <div>
          <label className="label" htmlFor="t-voor">
            Voor wie is het?
          </label>
          <input id="t-voor" className="input" value={forWhom} maxLength={80} onChange={(e) => setForWhom(e.target.value)} placeholder="Bijvoorbeeld: Lisa, mijn collega Mark, opa" />
        </div>
        <div>
          <label className="label" htmlFor="t-details">
            Vertel iets over die persoon of de gelegenheid <span className="font-normal text-ink-muted">(optioneel)</span>
          </label>
          <textarea
            id="t-details"
            className="input min-h-24"
            value={details}
            maxLength={600}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Bijvoorbeeld: is altijd te laat, houdt van tennis, wordt 40, gaat met pensioen na 25 jaar"
          />
        </div>
        {kind === "sinterklaasgedicht" && (
          <div>
            <label className="label" htmlFor="t-cadeau">
              Wat is het cadeau? <span className="font-normal text-ink-muted">(optioneel)</span>
            </label>
            <input id="t-cadeau" className="input" value={gift} maxLength={120} onChange={(e) => setGift(e.target.value)} placeholder="Bijvoorbeeld: een wekker" />
          </div>
        )}
        <fieldset>
          <legend className="label">Toon</legend>
          <div className="flex flex-wrap gap-2">
            {TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tone === t.id}
                onClick={() => setTone(t.id)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${tone === t.id ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </fieldset>
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button type="submit" className="btn btn-primary w-full py-3 text-base" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {busy ? "Even schrijven..." : result ? "Schrijf een nieuwe versie" : "Schrijf mijn tekst"}
        </button>
      </form>

      <div className="lg:sticky lg:top-24">
        {result ? (
          <div className="card p-5 sm:p-7">
            <p className="eyebrow">Jouw tekst</p>
            <textarea aria-label="Jouw tekst, je kunt hem hier aanpassen" className="input mt-3 min-h-80 font-display text-lg leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} />
            <p className="mt-2 text-xs text-ink-muted">Je kunt de tekst hierboven nog aanpassen.</p>
            {result.notice && <p className="mt-2 rounded-xl bg-sand-50 px-3 py-2 text-sm text-ink-soft">{result.notice}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={copy}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Gekopieerd" : "Kopiëren"}
              </button>
              <a className="btn btn-secondary" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
              <button type="button" className="btn btn-ghost" onClick={write} disabled={busy}>
                <RefreshCw className="h-4 w-4" /> Andere versie
              </button>
            </div>
          </div>
        ) : (
          <div className="card grid min-h-64 place-items-center p-8 text-center text-ink-muted">
            <div>
              <p className="text-4xl" aria-hidden>
                ✍️
              </p>
              <p className="mt-3">Vul links in voor wie het is en klik op &lsquo;Schrijf mijn tekst&rsquo;. Je tekst verschijnt hier.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
