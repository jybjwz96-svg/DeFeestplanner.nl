"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import type { AccessLevel, Article, Category, PartyType, PlanDetail, ProductLink } from "@/lib/types";
import { errorText } from "@/lib/errorText";

interface Toast {
  id: number;
  kind: "ok" | "fout";
  text: string;
}

interface Ctx {
  detail: PlanDetail;
  setDetail: (fn: (d: PlanDetail) => PlanDetail) => void;
  /** eigenaar: alles; helper: afvinken en taken oppakken; kijker: alleen lezen. */
  access: AccessLevel;
  readOnly: boolean;
  /** Token voor exports via de deellink (meekijk- of helperlink). */
  linkToken: string | null;
  articles: Article[];
  bySlug: Map<string, Article>;
  categories: Category[];
  links: Record<string, ProductLink[]>;
  party: PartyType | null;
  catName: (slug: string) => string;
  catIcon: (slug: string) => string;
  /** API-aanroep; toont een foutmelding als het misgaat en geeft dan null terug. */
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
  access,
  linkToken = null,
  articles,
  categories,
  links,
  party,
  children,
}: {
  initial: PlanDetail;
  access: AccessLevel;
  linkToken?: string | null;
  articles: Article[];
  categories: Category[];
  links: Record<string, ProductLink[]>;
  party: PartyType | null;
  children: ReactNode;
}) {
  const [detail, setDetailState] = useState(initial);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);
  const busy = useRef(0);
  const lastWrite = useRef(0);

  /**
   * Samen plannen: haal de planning opnieuw op als je terugkomt naar het tabblad, en elke minuut
   * zolang de pagina open is én de planning gedeeld wordt. Zo zie je wat de ander net heeft afgevinkt.
   * Nooit tijdens of vlak na een eigen wijziging (dan wint wat jij net deed).
   */
  const planId = detail.plan.id;
  const shared = access === "helper" || !!detail.plan.editToken;
  useEffect(() => {
    if (access === "kijker") return;
    let stopped = false;
    const refresh = async () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      if (busy.current > 0 || Date.now() - lastWrite.current < 4000) return;
      try {
        const headers: Record<string, string> = {};
        if (access === "helper" && linkToken) headers["x-helper-token"] = linkToken;
        const res = await fetch(`/api/plans/${planId}`, { headers, cache: "no-store" });
        if (!res.ok || stopped) return;
        const fresh = (await res.json()) as PlanDetail;
        if (stopped || busy.current > 0 || Date.now() - lastWrite.current < 4000) return;
        setDetailState((d) => ({ ...fresh, plan: { ...fresh.plan, editToken: fresh.plan.editToken ?? d.plan.editToken } }));
      } catch {
        /* stil: volgende keer opnieuw */
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    const timer = shared ? window.setInterval(refresh, 60_000) : undefined;
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisible);
      if (timer) window.clearInterval(timer);
    };
  }, [access, linkToken, planId, shared]);

  const toast = useCallback((text: string, kind: Toast["kind"] = "ok") => {
    const id = ++seq.current;
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "fout" ? 6000 : 3000);
  }, []);

  const call = useCallback(
    async <T,>(url: string, method: string, body?: unknown): Promise<T | null> => {
      busy.current++;
      lastWrite.current = Date.now();
      try {
        const headers: Record<string, string> = {};
        if (body !== undefined) headers["Content-Type"] = "application/json";
        if (access === "helper" && linkToken) headers["x-helper-token"] = linkToken;
        const res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? `Er ging iets mis (${res.status}).`);
        return data as T;
      } catch (e) {
        toast(errorText(e, "Er ging iets mis."), "fout");
        return null;
      } finally {
        busy.current--;
        lastWrite.current = Date.now();
      }
    },
    [toast, access, linkToken],
  );

  const value = useMemo<Ctx>(() => {
    const bySlug = new Map(articles.map((a) => [a.slug, a]));
    const cats = new Map(categories.map((c) => [c.slug, c]));
    return {
      detail,
      setDetail: (fn) => setDetailState((d) => fn(d)),
      access,
      readOnly: access === "kijker",
      linkToken,
      articles,
      bySlug,
      categories,
      links,
      party,
      catName: (s) => cats.get(s)?.name ?? s,
      catIcon: (s) => cats.get(s)?.icon ?? "Tag",
      call,
      toast,
    };
  }, [detail, access, linkToken, articles, categories, links, party, call, toast]);

  return (
    <DashboardContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-20 z-50 lg:bottom-4 flex flex-col items-center gap-2 px-4">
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
