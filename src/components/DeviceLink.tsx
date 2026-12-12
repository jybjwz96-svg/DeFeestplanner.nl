"use client";

import { useState } from "react";
import { Check, Copy, Loader2, Smartphone } from "lucide-react";
import { errorText } from "@/lib/errorText";

/**
 * "Stuur jezelf je link": open je planningen en lijsten ook op je laptop of een nieuwe telefoon.
 * De link is persoonlijk: wie hem heeft, kan je planningen beheren.
 */
export function DeviceLink({ className = "" }: { className?: string }) {
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (link) return link;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/eigenaar");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Dat lukte niet. Probeer het opnieuw.");
      const url = `${window.location.origin}/overzetten#${data.key}`;
      setLink(url);
      return url;
    } catch (e) {
      setError(errorText(e, "Dat lukte niet."));
      return null;
    } finally {
      setBusy(false);
    }
  };

  const text = (url: string) => `Mijn feestplanning bij De Feestplanners. Open deze link op je andere telefoon of laptop (niet doorsturen): ${url}`;

  return (
    <div className={`rounded-2xl border border-sand-200 bg-white p-4 ${className}`}>
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Smartphone className="h-4 w-4 text-accent" /> Ook op je laptop of een andere telefoon?
      </p>
      <p className="mt-1 text-xs text-ink-soft">Stuur jezelf je persoonlijke link. Open hem op het andere apparaat en je planningen en lijsten staan er ook. Niet doorsturen: wie de link heeft, kan alles aanpassen.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={busy}
          onClick={async () => {
            const url = await load();
            if (url) window.open(`https://wa.me/?text=${encodeURIComponent(text(url))}`, "_blank", "noopener");
          }}
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "💬"} Stuur naar mezelf
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={busy}
          onClick={async () => {
            const url = await load();
            if (!url) return;
            await navigator.clipboard?.writeText(url).catch(() => {});
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Gekopieerd" : "Kopieer link"}
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  );
}
