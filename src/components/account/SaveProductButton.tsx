"use client";

import { useEffect, useState } from "react";
import { Check, Heart } from "lucide-react";
import { isLoggedInHint } from "@/lib/loginHint";

/**
 * Klein hartje op een productkaart: zet het product op "Mijn verlanglijstje" (alleen met account).
 * Bezoekers zonder account zien niets (geen extra serververzoeken, geen rommel).
 */
export function SaveProductButton({ title, url, imageUrl, className = "" }: { title: string; url: string; imageUrl?: string | null; className?: string }) {
  const [show, setShow] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error">("idle");
  useEffect(() => setShow(isLoggedInHint()), []);
  if (!show) return null;
  async function save(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setState("busy");
    const r = await fetch("/api/account/verlanglijst", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: title.slice(0, 160), url, imageUrl: imageUrl?.startsWith("https://") ? imageUrl : null }),
    }).catch(() => null);
    setState(r?.ok ? "saved" : "error");
  }
  return (
    <button
      type="button"
      onClick={save}
      disabled={state === "busy" || state === "saved"}
      title={state === "saved" ? "Op je verlanglijst" : "Bewaar op mijn verlanglijst"}
      aria-label={state === "saved" ? "Op je verlanglijst" : `Bewaar ${title} op mijn verlanglijst`}
      className={`grid h-7 w-7 place-items-center rounded-full border bg-white/95 shadow-sm transition ${state === "saved" ? "border-sage text-sage" : state === "error" ? "border-danger text-danger" : "border-sand-200 text-ink-soft hover:border-accent hover:text-accent"} ${className}`}
    >
      {state === "saved" ? <Check className="h-3.5 w-3.5" /> : <Heart className="h-3.5 w-3.5" />}
    </button>
  );
}
