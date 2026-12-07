"use client";

import { useEffect, useState } from "react";
import { BookmarkCheck, X } from "lucide-react";
import { InstallApp } from "@/components/InstallApp";
import { CalendarButton } from "./TasksPanels";
import { useDashboard } from "./context";

const key = (planId: string) => `fp:bewaard:${planId}`;

/**
 * "Bewaar je planning": direct na het maken van een planning één duidelijke stap, zodat niemand
 * zijn planning kwijtraakt en je vanzelf terugkomt. Drie manieren: naar jezelf sturen via WhatsApp,
 * op je beginscherm zetten, herinneringen in je agenda. Weg te klikken; daarna niet meer getoond.
 */
export function KeepPlan() {
  const { detail, access } = useDashboard();
  const planId = detail.plan.id;
  const [show, setShow] = useState(false);
  const [link, setLink] = useState<string | null>(null);

  useEffect(() => {
    if (access !== "eigenaar") return;
    let done = false;
    try {
      done = window.localStorage.getItem(key(planId)) === "1";
    } catch {
      /* geen opslag: gewoon tonen */
    }
    if (done) return;
    setShow(true);
    // Link alvast ophalen, zodat de WhatsApp-knop direct werkt (geen geblokkeerd venster op iPhone).
    fetch("/api/eigenaar")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { key?: string } | null) => d?.key && setLink(`${window.location.origin}/overzetten#${d.key}`))
      .catch(() => undefined);
  }, [access, planId]);

  if (!show) return null;

  const close = () => {
    try {
      window.localStorage.setItem(key(planId), "1");
    } catch {
      /* niet erg */
    }
    setShow(false);
  };

  const text = (url: string) => `Mijn feestplanning "${detail.plan.name}" bij De Feestplanners. Open deze link om verder te gaan (niet doorsturen): ${url}`;

  return (
    <section className="no-print relative mb-5 rounded-2xl border border-accent/30 bg-accent-soft/40 p-4 pr-10 sm:p-5 sm:pr-12" aria-labelledby="bewaar-titel">
      <button type="button" onClick={close} className="absolute right-2 top-2 rounded-full p-1.5 text-ink-muted hover:bg-white" aria-label="Sluiten, ik heb mijn planning bewaard">
        <X className="h-4 w-4" />
      </button>
      <h2 id="bewaar-titel" className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal">
        <BookmarkCheck className="h-5 w-5 text-accent" /> Bewaar je planning
      </h2>
      <p className="mt-1 text-sm text-ink-soft">Je hebt geen account nodig, maar zo raak je je planning nooit kwijt en vind je hem snel terug.</p>
      <div className="mt-3 flex flex-wrap items-start gap-2">
        {link ? (
          <a href={`https://wa.me/?text=${encodeURIComponent(text(link))}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            💬 Stuur naar mezelf
          </a>
        ) : (
          <span className="btn btn-primary btn-sm opacity-60" aria-busy="true">
            💬 Stuur naar mezelf
          </span>
        )}
        <InstallApp />
        <CalendarButton />
      </div>
      {!detail.plan.date && <p className="mt-2 text-xs text-ink-muted">Vul een datum in bij Instellingen, dan kun je ook herinneringen in je agenda zetten.</p>}
      <button type="button" onClick={close} className="mt-3 text-xs font-semibold text-accent hover:underline">
        Klaar, ik heb hem bewaard
      </button>
    </section>
  );
}
