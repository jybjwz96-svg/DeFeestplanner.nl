"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

/**
 * Dun laadbalkje bovenin zodra je op een link naar een andere pagina tikt.
 * Vervangt het oude "Even laden…"-scherm (app/loading.tsx): dat zat ook bij het
 * eerste bezoek in de weg, waardoor de pagina later verscheen en verschoof
 * (slecht voor de snelheidsscore). Dit balkje doet niets bij het eerste laden.
 */
function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [busy, setBusy] = useState(false);

  // Nieuwe pagina staat er: balkje weg.
  useEffect(() => setBusy(false), [pathname, search]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      // Zelfde pagina (bijv. #anker): niets te laden.
      if (url.pathname === location.pathname && url.search === location.search) return;
      setBusy(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Vangnet: nooit langer dan 15 seconden blijven hangen.
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setBusy(false), 15000);
    return () => clearTimeout(t);
  }, [busy]);

  if (!busy) return null;
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 top-0 z-[60] h-1 overflow-hidden" role="status" aria-label="Pagina laden">
      <div className="nav-progress h-full w-1/3 rounded-r-full bg-accent" />
    </div>
  );
}

export function NavProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
