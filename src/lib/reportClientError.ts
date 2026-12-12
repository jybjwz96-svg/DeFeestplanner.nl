/** Stuur een fout uit de browser naar onze eigen foutmelder (/api/fout). Max 5 per pagina-bezoek. */
let sent = 0;
const seen = new Set<string>();

export function reportClientError(err: unknown, source: "browser" | "pagina" = "browser") {
  if (typeof window === "undefined" || sent >= 5) return;
  const e = err instanceof Error ? err : new Error(typeof err === "string" ? err : JSON.stringify(err ?? "onbekend")?.slice(0, 300));
  const message = `${e.name && e.name !== "Error" ? `${e.name}: ` : ""}${e.message}`;
  if (seen.has(message)) return;
  seen.add(message);
  sent++;
  const body = JSON.stringify({ source, message, stack: e.stack ?? "", page: location.pathname });
  try {
    if (navigator.sendBeacon?.("/api/fout", new Blob([body], { type: "application/json" }))) return;
  } catch {
    /* val terug op fetch */
  }
  fetch("/api/fout", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
}
