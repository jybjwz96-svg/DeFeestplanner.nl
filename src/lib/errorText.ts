/**
 * Zet een fout om in een begrijpelijke Nederlandse melding.
 * - Geen internet (fetch faalt met TypeError, of de browser is offline): duidelijke offline-melding.
 * - Kapot antwoord (bijv. HTML-storingspagina in plaats van JSON): algemene melding.
 * - Onze eigen meldingen (Error met Nederlandse tekst) blijven staan.
 */
export const OFFLINE_TEXT = "Geen internetverbinding. Je wijziging is niet bewaard: probeer het opnieuw zodra je weer online bent.";
export const SERVER_TEXT = "Er ging iets mis aan onze kant. Probeer het over een paar tellen opnieuw.";

export function errorText(e: unknown, fallback: string): string {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return OFFLINE_TEXT;
  if (e instanceof TypeError) return OFFLINE_TEXT;
  if (e instanceof SyntaxError) return SERVER_TEXT;
  if (e instanceof Error && e.message) return e.message;
  return fallback;
}
