import type { Instrumentation } from "next";

/** Foutmelder voor de server: fouten bij het opbouwen van pagina's of in /api komen op /beheer. */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  // Alleen op de gewone Node-server (niet in de edge-variant: daar is geen database).
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    const { normalizeEntry } = await import("./lib/errorReport");
    const { logError } = await import("./lib/db/errors");
    const e = err instanceof Error ? err : new Error(String(err));
    const digest = typeof err === "object" && err !== null && "digest" in err ? ` (code ${String((err as { digest: unknown }).digest)})` : "";
    const ua = (request.headers["user-agent"] as string | undefined) ?? "";
    const entry = normalizeEntry({ source: "server", message: `${e.message}${digest}`, stack: `${context.routeType} ${context.routePath}\n${e.stack ?? ""}`, page: request.path }, ua);
    if (entry) await logError(entry);
  } catch {
    // foutmelder mag nooit zelf iets breken
  }
};
