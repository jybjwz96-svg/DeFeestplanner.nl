"use client";

import { useEffect } from "react";
import Link from "next/link";
import { reportClientError } from "@/lib/reportClientError";

/** Nette foutpagina als er onderweg iets misgaat (bijv. de database hapert even). */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[pagina]", error);
    if (!(typeof navigator !== "undefined" && navigator.onLine === false)) reportClientError(error, "pagina");
  }, [error]);
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  return (
    <div className="container-page py-24 text-center">
      <p className="text-6xl" aria-hidden>
        {offline ? "📶" : "🎈"}
      </p>
      <h1 className="mt-4 text-3xl font-semibold">{offline ? "Je bent offline" : "Oeps, dat ging even mis"}</h1>
      <p className="mx-auto mt-3 max-w-md text-ink-soft">
        {offline
          ? "Er is nu geen internetverbinding. Je planning is veilig bewaard; probeer het opnieuw zodra je weer verbinding hebt."
          : "Er ging iets mis aan onze kant. Je gegevens zijn veilig. Probeer het nog een keer; lukt het niet, kijk dan over een paar minuten opnieuw."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          Probeer opnieuw
        </button>
        <Link href="/" className="btn btn-secondary">
          Naar home
        </Link>
      </div>
    </div>
  );
}
