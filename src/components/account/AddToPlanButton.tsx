"use client";

import { useState } from "react";
import { Check, Loader2, Plus } from "lucide-react";

/** Zet een catalogusartikel met één tik op de checklist van je feest (bestaande functie van de planning). */
export function AddToPlanButton({ planId, articleSlug, name }: { planId: string; articleSlug: string; name: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  async function add() {
    setState("busy");
    const r = await fetch(`/api/plans/${planId}/items`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ articleSlug }) }).catch(() => null);
    setState(r?.ok ? "done" : "error");
  }
  return (
    <button type="button" onClick={add} disabled={state === "busy" || state === "done"} className={`btn btn-sm shrink-0 ${state === "done" ? "bg-sage-soft text-sage" : "btn-secondary"}`} aria-label={`${name} op mijn lijst zetten`}>
      {state === "busy" ? <Loader2 className="h-4 w-4 animate-spin" /> : state === "done" ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {state === "done" ? "Op je lijst" : state === "error" ? "Opnieuw" : "Op mijn lijst"}
    </button>
  );
}
