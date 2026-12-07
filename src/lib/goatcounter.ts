/**
 * Bezoekerscijfers uit GoatCounter voor de beheerpagina (alleen server-side).
 * Instellen: Netlify-variabele GOATCOUNTER_API_TOKEN (API-sleutel met leesrechten voor statistieken).
 */
const BASE = "https://defeestplanner.goatcounter.com/api/v0";

export interface VisitorStats {
  today: number;
  week: number;
  month: number;
  topPages: { path: string; title: string; count: number }[];
  /** Klikken op bol- en Amazon-knoppen (GoatCounter-gebeurtenissen "klik-bol/..."). */
  topClicks: { path: string; title: string; count: number }[];
  /** Wat bezoekers maakten: planningen, uitnodigingen, lijsten (gebeurtenissen "maak-..."), opgeteld per soort. */
  made: { kind: string; title: string; count: number }[];
}

type Hit = { path: string; title?: string; count?: number; event?: boolean };

/** Splits GoatCounter-hits in pagina's en winkelklikken (top 10 van elk). */
export function splitHits(hits: Hit[]): Pick<VisitorStats, "topPages" | "topClicks" | "made"> {
  const row = (h: Hit) => ({ path: h.path, title: h.title ?? "", count: h.count ?? 0 });
  const isMade = (h: Hit) => /^\/?maak-/.test(h.path);
  const isClick = (h: Hit) => !isMade(h) && (!!h.event || /^\/?klik-/.test(h.path));
  // "maak-planning/verjaardagsfeest" en "maak-planning/kerstfeest" samen tellen als "planning".
  const made = new Map<string, { kind: string; title: string; count: number }>();
  for (const h of hits.filter(isMade)) {
    const kind = h.path.replace(/^\/?maak-/, "").split("/")[0];
    const m = made.get(kind) ?? { kind, title: h.title ?? kind, count: 0 };
    m.count += h.count ?? 0;
    made.set(kind, m);
  }
  return {
    topPages: hits.filter((h) => !isClick(h) && !isMade(h)).slice(0, 10).map(row),
    topClicks: hits.filter(isClick).slice(0, 10).map(row),
    made: [...made.values()].sort((a, b) => b.count - a.count),
  };
}

export type VisitorResult = { ok: true; stats: VisitorStats } | { ok: false; reason: "geen_token" | "fout"; message?: string };

/** Afronden op het hele uur, zoals de API vraagt. */
function hourIso(d: Date): string {
  const x = new Date(d);
  x.setUTCMinutes(0, 0, 0);
  return x.toISOString().replace(".000Z", "Z");
}

/** Begin van vandaag in Nederland, als UTC-tijdstip. */
export function startOfTodayNL(now = new Date()): Date {
  const hourNL = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Amsterdam", hour: "2-digit", hourCycle: "h23" }).format(now));
  const d = new Date(now);
  d.setUTCMinutes(0, 0, 0);
  return new Date(d.getTime() - hourNL * 3_600_000);
}

async function get<T>(token: string, path: string, params: Record<string, string>): Promise<T> {
  const url = `${BASE}${path}?${new URLSearchParams(params)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? "De API-sleutel klopt niet of mag geen statistieken lezen." : `GoatCounter gaf fout ${res.status}.`);
  return (await res.json()) as T;
}

export async function visitorStats(now = new Date()): Promise<VisitorResult> {
  const token = process.env.GOATCOUNTER_API_TOKEN;
  if (!token) return { ok: false, reason: "geen_token" };
  const end = hourIso(new Date(now.getTime() + 3_600_000));
  const ago = (days: number) => hourIso(new Date(now.getTime() - days * 86_400_000));
  try {
    const total = (start: string) => get<{ total?: number }>(token, "/stats/total", { start, end }).then((r) => r.total ?? 0);
    const today = await total(hourIso(startOfTodayNL(now)));
    const week = await total(ago(7));
    const month = await total(ago(30));
    const hits = await get<{ hits?: Hit[] }>(token, "/stats/hits", { start: ago(30), end, limit: "100" });
    return { ok: true, stats: { today, week, month, ...splitHits(hits.hits ?? []) } };
  } catch (e) {
    return { ok: false, reason: "fout", message: e instanceof Error ? e.message : undefined };
  }
}
