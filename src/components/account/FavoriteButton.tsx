"use client";

import { useEffect, useState } from "react";
import Link from "@/components/SmartLink";
import { Heart } from "lucide-react";
import { isLoggedInHint } from "@/lib/loginHint";

/** Eén verzoek per paginabezoek, gedeeld door alle hartjes op de pagina. */
let favPromise: Promise<Set<string>> | null = null;
function loadFavorites(): Promise<Set<string>> {
  favPromise ??= fetch("/api/account/favorieten", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : { paths: [] }))
    .then((d: { paths?: string[] }) => new Set(d.paths ?? []))
    .catch(() => new Set<string>());
  return favPromise;
}

/**
 * Hartje "Bewaar als favoriet" (alleen met account). Niet ingelogd? Dan een korte uitleg
 * met een link naar inloggen. Bezoekers zonder account doen geen enkel serververzoek.
 */
export function FavoriteButton({ path, title, kind, className = "" }: { path: string; title: string; kind: string; className?: string }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    if (!isLoggedInHint()) return;
    setLoggedIn(true);
    loadFavorites().then((s) => setOn(s.has(path)));
  }, [path]);

  async function toggle() {
    if (!loggedIn) {
      setHint((h) => !h);
      return;
    }
    setBusy(true);
    const next = !on;
    setOn(next);
    try {
      const r = await fetch("/api/account/favorieten", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ path, title, kind, on: next }) });
      if (r.status === 401) {
        setLoggedIn(false);
        setOn(false);
        setHint(true);
      } else if (!r.ok) setOn(!next);
      else favPromise = null;
    } catch {
      setOn(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className={`relative inline-flex ${className}`}>
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={loggedIn ? on : undefined}
        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium shadow-sm transition ${on ? "border-accent bg-accent-soft text-accent-dark" : "border-sand-200 bg-white text-ink hover:border-accent hover:text-accent"}`}
      >
        <Heart className={`h-4 w-4 ${on ? "fill-current" : ""}`} aria-hidden />
        {on ? "Bewaard" : "Bewaar"}
      </button>
      {hint && (
        <span role="status" className="absolute left-0 top-full z-20 mt-2 w-64 rounded-2xl border border-sand-200 bg-white p-3 text-left text-sm font-normal text-ink shadow-lg">
          Bewaar je favoriete feesten en ideeën met een gratis account. Inloggen is niet verplicht: alles werkt ook zonder.
          <Link href={`/inloggen?terug=${encodeURIComponent(path)}`} className="mt-2 block font-semibold text-accent underline">
            Gratis inloggen met Google
          </Link>
        </span>
      )}
    </span>
  );
}
