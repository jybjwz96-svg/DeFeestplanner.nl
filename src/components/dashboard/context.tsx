"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import type { Article, Category, PartyType, PlanDetail } from "@/lib/types";

interface Toast {
  id: number;
  kind: "ok" | "fout";
  text: string;
}

interface Ctx {
  detail: PlanDetail;
  setDetail: (fn: (d: PlanDetail) => PlanDetail) => void;
  readOnly: boolean;
  articles: Article[];
  bySlug: Map<string, Article>;
  categories: Category[];
  party: PartyType | null;
  catName: (slug: string) => string;
  catIcon: (slug: string) => string;
  /** Voer een API-aanroep uit; toont een foutmelding als het misgaat. */
  call: <T>(url: string, method: string, body?: unknown) => Promise<T | null>;
  toast: (text: string, kind?: Toast["kind"]) => void;
}

const DashboardContext = createContext<Ctx | null>(null);

export function useDashboard() {
  const c = useContext(DashboardContext);
  if (!c) throw new Error("useDashboard buiten DashboardProvider");
  return c;
}

export function DashboardProvider({
  initial,
  readOnly,
  articles,
  categories,
  party,
  children,
}: {
  initial: PlanDetail;
  readOnly: boolean;
  articles: Article[];
  categories: Category[];
  party: PartyType | null;
  children: ReactNode;
}) {
  const [detail, setDetailState] = useState(initial);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);

  const toast = useCallback((text: string, kind: Toast["kind"] = "ok") => {
    const id = ++seq.current;
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "fout" ? 6000 : 3000);
  }, []);

  const call = useCallback(
    async <T,>(url: string, method: string, body?: unknown): Promise<T | null> => {
      try {
        const res = await fetch(url, {
          method,
          headers: body ? { "Content-Type": "application/json" } : undefined,
          body: body ? JSON.stringify(body) : undefined,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? `Er ging iets mis (${res.status}).`);
        return data as T;
      } catch (e) {
        toast(e instanceof Error ? e.message : "Er ging iets mis.", "fout");
        return null;
      }
    },
    [toast],
  );

  const value = useMemo<Ctx>(() => {
    const bySlug = new Map(articles.map((a) => [a.slug, a]));
    const cats = new Map(categories.map((c) => [c.slug, c]));
    return {
      detail,
      setDetail: (fn) => setDetailState((d) => fn(d)),
      readOnly,
      articles,
      bySlug,
      categories,
      party,
      catName: (s) => cats.get(s)?.name ?? s,
      catIcon: (s) => cats.get(s)?.icon ?? "Tag",
      call,
      toast,
    };
  }, [detail, readOnly, articles, categories, party, call, toast]);

  return (
    <DashboardContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-fade-up pointer-events-auto flex max-w-md items-center gap-2 rounded-full px-4 py-2.5 text-sm shadow-[var(--shadow-lift)] ${t.kind === "fout" ? "bg-danger text-white" : "bg-ink text-white"}`}
          >
            {t.kind === "fout" ? <AlertTriangle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0" />}
            <span>{t.text}</span>
            <button type="button" aria-label="Sluiten" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>
              <X className="h-3.5 w-3.5 opacity-70" />
            </button>
          </div>
        ))}
      </div>
    </DashboardContext.Provider>
  );
}
