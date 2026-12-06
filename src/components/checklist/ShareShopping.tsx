"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { PlanLine } from "@/lib/types";
import { unitLabel } from "@/lib/types";
import { shoppingText } from "@/lib/planner/insights";

/** Knoppen om de boodschappenlijst te delen via WhatsApp of te kopiëren (werkt ook zonder opslaan). */
export function ShareShopping({ items, title, className = "" }: { items: PlanLine[]; title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const text = shoppingText(items, { title: `Boodschappenlijst: ${title}`, unit: (l) => unitLabel(l.unit, l.qty) });
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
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
            /* klembord niet beschikbaar: niets doen */
          }
        }}
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Gekopieerd" : "Kopieer lijst"}
      </button>
    </div>
  );
}
