"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Alles na de checklist in tabbladen, zodat de pagina kort blijft.
 * Een link naar #muziek, #hapjes enz. opent het juiste tabblad.
 */
export function ExtrasTabs({ tabs }: { tabs: { id: string; label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const open = () => {
      const h = window.location.hash.slice(1);
      if (tabs.some((t) => t.id === h)) {
        setActive(h);
        ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    // Ook als de hash al klopt (tweede tik op dezelfde knop) het tabblad openen en erheen scrollen.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href^='#']");
      const id = a?.getAttribute("href")?.slice(1);
      if (id && tabs.some((t) => t.id === id)) {
        e.preventDefault();
        history.replaceState(null, "", `#${id}`);
        open();
      }
    };
    open();
    window.addEventListener("hashchange", open);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", open);
      document.removeEventListener("click", onClick);
    };
  }, [tabs]);

  return (
    <div ref={ref} className="scroll-mt-24">
      <p className="eyebrow">Meer voor je feest</p>
      <div className="no-print mt-3 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Meer voor je feest">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={active === t.id}
            aria-controls={`paneel-${t.id}`}
            onClick={() => {
              setActive(t.id);
              history.replaceState(null, "", `#${t.id}`);
            }}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${active === t.id ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} id={`paneel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={active !== t.id} className="mt-6">
          {t.content}
        </div>
      ))}
    </div>
  );
}
