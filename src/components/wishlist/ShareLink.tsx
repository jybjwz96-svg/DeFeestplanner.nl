"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Mail, Share2 } from "lucide-react";

/** Deel een link: kopiëren, WhatsApp, e-mail en (op de telefoon) de deelknop van het systeem. */
export function ShareLink({ path, title, text }: { path: string; title: string; text: string }) {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    setOrigin(window.location.origin);
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);
  const url = `${origin}${path}`;
  const message = `${text}\n${url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Kopiëren niet toegestaan: het veld is selecteerbaar
    }
  };
  const share = async () => {
    try {
      await navigator.share({ title, text, url });
    } catch {
      // geannuleerd
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input readOnly className="input text-xs" value={url} aria-label="Deellink" onFocus={(e) => e.target.select()} />
        <button type="button" onClick={copy} className="btn btn-secondary shrink-0" aria-label="Link kopiëren">
          {copied ? <Check className="h-4 w-4 text-sage" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
          WhatsApp
        </a>
        <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(message)}`} className="btn btn-secondary btn-sm">
          <Mail className="h-3.5 w-3.5" /> E-mail
        </a>
        {canShare && (
          <button type="button" onClick={share} className="btn btn-secondary btn-sm">
            <Share2 className="h-3.5 w-3.5" /> Delen
          </button>
        )}
        <span aria-live="polite" className="self-center text-xs text-sage">
          {copied ? "Link gekopieerd" : ""}
        </span>
      </div>
    </div>
  );
}
