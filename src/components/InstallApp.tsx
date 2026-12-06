"use client";

import { useEffect, useState } from "react";
import { Smartphone, Share, X } from "lucide-react";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type Mode = "android" | "ios" | null;

/**
 * Knop "Zet op je beginscherm": op Android via de installatievraag van de browser,
 * op iPhone met een korte uitleg (Delen → Zet op beginscherm). Verborgen als de site al als app draait.
 */
export function InstallApp({ className = "" }: { className?: string }) {
  const [mode, setMode] = useState<Mode>(null);
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) setMode("ios");
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as PromptEvent);
      setMode("android");
    };
    const onInstalled = () => setMode(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!mode) return null;

  const click = async () => {
    if (mode === "ios") return setHelp((h) => !h);
    if (!prompt) return;
    await prompt.prompt();
    const r = await prompt.userChoice.catch(() => ({ outcome: "dismissed" }));
    if (r.outcome === "accepted") setMode(null);
    setPrompt(null);
  };

  return (
    <div className={className}>
      <button type="button" onClick={click} className="btn btn-secondary btn-sm" aria-expanded={mode === "ios" ? help : undefined}>
        <Smartphone className="h-4 w-4" /> Zet op je beginscherm
      </button>
      {help && (
        <div className="relative mt-2 max-w-xs rounded-2xl border border-sand-200 bg-white p-3 pr-8 text-sm shadow-sm">
          <button type="button" className="absolute right-2 top-2 rounded-full p-1 text-ink-muted hover:bg-sand-100" onClick={() => setHelp(false)} aria-label="Sluiten">
            <X className="h-4 w-4" />
          </button>
          <p>
            Tik onderin Safari op <Share className="inline h-4 w-4 align-text-bottom" aria-label="Delen" /> en kies <strong>Zet op beginscherm</strong>. Dan staat De Feestplanners als app op je telefoon.
          </p>
        </div>
      )}
    </div>
  );
}
