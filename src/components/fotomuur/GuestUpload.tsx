"use client";

import { useRef, useState } from "react";
import { Camera, Check, Loader2 } from "lucide-react";
import { shrinkPhoto as shrink } from "@/lib/shrinkPhoto";
import { errorText } from "@/lib/errorText";

/** Uploaden voor gasten: foto's kiezen of maken, optioneel je naam. Geen account nodig. */
export function GuestUpload({ token, left: initialLeft }: { token: string; left: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [left, setLeft] = useState(initialLeft);
  const [sent, setSent] = useState(0);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const list = Array.from(files).slice(0, Math.max(0, left));
    if (files.length > list.length) setError(`Er passen nog ${left} foto's op de fotomuur; de eerste ${list.length} worden verstuurd.`);
    setProgress({ done: 0, total: list.length });
    let ok = 0;
    for (const [i, f] of list.entries()) {
      try {
        const { blob, w, h } = await shrink(f);
        const form = new FormData();
        form.set("foto", blob, "foto.jpg");
        form.set("naam", name);
        form.set("breedte", String(w));
        form.set("hoogte", String(h));
        const r = await fetch(`/api/fotomuur/${token}`, { method: "POST", body: form });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) {
          setError(d.error ?? "Versturen lukte niet. Probeer het opnieuw.");
          if (r.status === 409 || r.status === 403 || r.status === 404) break;
        } else {
          ok++;
          if (typeof d.left === "number") setLeft(d.left);
        }
      } catch (e) {
        setError(errorText(e, "Deze foto lukte niet."));
      }
      setProgress({ done: i + 1, total: list.length });
    }
    setSent((s) => s + ok);
    setProgress(null);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="gast-naam" className="label">
          Je naam (optioneel)
        </label>
        <input id="gast-naam" className="input" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="Zo weet de organisator van wie de foto is" autoComplete="given-name" />
      </div>
      <input ref={input} type="file" accept="image/*" multiple className="sr-only" id="gast-fotos" onChange={(e) => upload(e.target.files)} disabled={!!progress || left <= 0} />
      <label htmlFor="gast-fotos" className={`btn btn-primary w-full cursor-pointer py-4 text-base ${progress || left <= 0 ? "pointer-events-none opacity-60" : ""}`}>
        {progress ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
        {progress ? `Versturen: ${progress.done} van ${progress.total}...` : left <= 0 ? "De fotomuur is vol" : sent ? "Nog meer foto's sturen" : "Kies of maak foto's"}
      </label>
      {sent > 0 && !progress && (
        <p role="status" className="flex items-center gap-2 rounded-2xl bg-sage-soft px-4 py-3 text-sm font-semibold text-sage">
          <Check className="h-5 w-5" /> Bedankt! {sent} {sent === 1 ? "foto is" : "foto's zijn"} verstuurd naar de organisator.
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-accent-soft px-3 py-2 text-sm text-accent-dark">
          {error}
        </p>
      )}
    </div>
  );
}
