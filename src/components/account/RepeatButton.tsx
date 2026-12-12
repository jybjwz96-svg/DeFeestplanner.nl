"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Repeat } from "lucide-react";

/** "Herhaal dit feest": nieuwe planning voor volgend jaar, met alles al klaar. */
export function RepeatButton({ planId, label = "Herhaal", className = "btn btn-secondary btn-sm" }: { planId: string; label?: string; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function go() {
    setBusy(true);
    setError("");
    const r = await fetch(`/api/plans/${planId}/herhalen`, { method: "POST" }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok && d.id) router.push(`/planning/${d.id}?nieuw=1`);
    else {
      setBusy(false);
      setError(d.error ?? "Dat lukte niet.");
    }
  }
  return (
    <>
      <button type="button" onClick={go} disabled={busy} className={className}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Repeat className="h-4 w-4" />} {label}
      </button>
      {error && <span className="text-xs text-accent-dark">{error}</span>}
    </>
  );
}
