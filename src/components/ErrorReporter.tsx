"use client";

import { useEffect } from "react";
import { reportClientError } from "@/lib/reportClientError";

/** Vangt onverwachte fouten in de browser op en meldt ze aan onze eigen foutmelder. Toont zelf niets. */
export function ErrorReporter() {
  useEffect(() => {
    const onError = (ev: ErrorEvent) => reportClientError(ev.error ?? ev.message);
    const onRejection = (ev: PromiseRejectionEvent) => {
      const r = ev.reason;
      // Wegvallend internet is geen fout van de site.
      if (r instanceof TypeError && /fetch|network|load failed/i.test(r.message)) return;
      if (r && typeof r === "object" && "name" in r && (r as { name: string }).name === "AbortError") return;
      reportClientError(r);
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
