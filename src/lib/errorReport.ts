/**
 * Foutmelder: kleine, privacyvriendelijke opschoning van foutmeldingen.
 * Geen IP-adressen, geen zoekparameters (daar kunnen sleutels of namen in staan),
 * alleen het soort browser en de pagina zonder ?-deel.
 */

export type ErrorSource = "browser" | "server" | "pagina";

export interface ErrorEntry {
  source: ErrorSource;
  message: string;
  stack: string;
  page: string;
  browser: string;
}

const MAX_MESSAGE = 300;
const MAX_STACK = 1500;

/** Haal tokens, e-mailadressen en lange cijferreeksen uit een tekst. */
export function scrub(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[e-mail]")
    .replace(/\b[A-Za-z0-9_-]{24,}\b/g, "[sleutel]")
    .replace(/\b\d{6,}\b/g, "[nummer]");
}

/** Alleen het pad, zonder ?-deel of #-deel; lange id's in het pad worden ingekort. */
export function cleanPage(raw: string): string {
  let path = raw || "/";
  try {
    path = new URL(raw, "https://x.invalid").pathname;
  } catch {
    path = raw.split(/[?#]/)[0] ?? "/";
  }
  return scrub(path).slice(0, 200) || "/";
}

/** Grof soort browser/apparaat, geen volledige user-agent (die is bijna een vingerafdruk). */
export function browserFamily(ua: string): string {
  const u = ua || "";
  const device = /iPhone|iPad/.test(u) ? "iPhone/iPad" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "Windows" : /Mac OS X/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "onbekend";
  const browser = /bot|crawl|spider/i.test(u)
    ? "bot"
    : /Edg\//.test(u)
      ? "Edge"
      : /SamsungBrowser/.test(u)
        ? "Samsung"
        : /FBAN|FBAV|Instagram/.test(u)
          ? "Facebook/Instagram-app"
          : /CriOS|Chrome\//.test(u)
            ? "Chrome"
            : /FxiOS|Firefox\//.test(u)
              ? "Firefox"
              : /Safari\//.test(u)
                ? "Safari"
                : "anders";
  return `${browser} · ${device}`;
}

/** Fouten die niets met onze site te maken hebben (browser-extensies, vertaal-plugins, bots). */
export function isNoise(message: string, stack: string): boolean {
  const all = `${message}\n${stack}`;
  return (
    !message.trim() ||
    /^Script error\.?$/i.test(message.trim()) ||
    /chrome-extension:|moz-extension:|safari-extension:|safari-web-extension:/.test(all) ||
    /ResizeObserver loop/.test(message) ||
    /__gCrWeb|webkit\.messageHandlers|instantSearchSDKJSBridgeClearHighlight/.test(all)
  );
}

export function normalizeEntry(input: { source?: unknown; message?: unknown; stack?: unknown; page?: unknown }, userAgent: string): ErrorEntry | null {
  const source: ErrorSource = input.source === "server" || input.source === "pagina" ? input.source : "browser";
  const message = scrub(String(input.message ?? "")).slice(0, MAX_MESSAGE);
  const stack = scrub(String(input.stack ?? "")).slice(0, MAX_STACK);
  if (isNoise(message, stack)) return null;
  return { source, message, stack, page: cleanPage(String(input.page ?? "/")), browser: browserFamily(userAgent) };
}

/** Zelfde fout op dezelfde pagina telt als één regel met een teller. */
export function errorKey(e: Pick<ErrorEntry, "source" | "message" | "page">): string {
  const base = `${e.source}|${e.message}|${e.page.replace(/\/[A-Za-z0-9_-]{8,}/g, "/…")}`;
  let h = 0;
  for (let i = 0; i < base.length; i++) h = (Math.imul(31, h) + base.charCodeAt(i)) | 0;
  return `${(h >>> 0).toString(36)}-${base.length}`;
}
