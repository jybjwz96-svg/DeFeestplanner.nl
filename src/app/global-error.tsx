"use client";

import { useEffect } from "react";
import { reportClientError } from "@/lib/reportClientError";

/** Laatste vangnet als zelfs de opmaak van de site niet laadt. Bewust zonder externe stijlen. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => reportClientError(error, "pagina"), [error]);
  return (
    <html lang="nl">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#FCF8F3", color: "#2B2420" }}>
        <main style={{ maxWidth: 480, margin: "0 auto", padding: "96px 24px", textAlign: "center" }}>
          <p style={{ fontSize: 56, margin: 0 }} aria-hidden>
            🎈
          </p>
          <h1 style={{ fontSize: 28, margin: "16px 0 8px" }}>Oeps, dat ging even mis</h1>
          <p style={{ color: "#6B5E55", lineHeight: 1.5 }}>De Feestplanners laadt nu even niet goed. Je gegevens zijn veilig. Probeer het opnieuw of kijk over een paar minuten nog eens.</p>
          <div style={{ marginTop: 28, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" onClick={reset} style={{ background: "#B85A33", color: "#fff", border: 0, borderRadius: 999, padding: "12px 22px", fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
              Probeer opnieuw
            </button>
            <a href="/" style={{ border: "1px solid #D9CFC4", color: "#2B2420", borderRadius: 999, padding: "12px 22px", fontSize: 16, fontWeight: 600, textDecoration: "none" }}>
              Naar home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
