/**
 * Bezoekerscijfers uit GoatCounter voor de beheerpagina (alleen server-side).
 * Instellen: Netlify-variabele GOATCOUNTER_API_TOKEN (API-sleutel met leesrechten voor statistieken).
 */
import { clickShopName } from "./clickShops";

const BASE = "https://defeestplanner.goatcounter.com/api/v0";

/** Klikken op winkelknoppen per winkel, voor vandaag, 7 en 30 dagen. */
export interface ShopClicks {
  id: string;
  name: string;
  today: number;
  week: number;
  month: number;
}

export interface VisitorStats {
  today: number;
  week: number;
  month: number;
  topPages: { path: string; title: string; count: number }[];
  /** Klikken op bol- en Amazon-knoppen (GoatCounter-gebeurtenissen "klik-bol/..."). */
  topClicks: { path: string; title: string; count: number }[];
  /** Wat bezoekers maakten: planningen, uitnodigingen, lijsten (gebeurtenissen "maak-..."), opgeteld per soort. */
  made: { kind: string; title: string; count: number }[];
  /** Klikken per winkel; null als het ophalen mislukte. */
  shopClicks: ShopClicks[] | null;
  /** true als GoatCounter meer klikregels had dan we ophaalden (cijfers zijn dan "minstens"). */
  shopClicksPartial: boolean;
}

type Hit = { path: string; title?: string; count?: number; event?: boolean; path_id?: number };

/** Winkel-id uit een klikpad, bijv. "klik-bol/ballonnen" -> "bol". */
export function clickShopId(path: string): string | null {
  return path.match(/^\/?klik-([a-z0-9-]+)\//)?.[1] ?? null;
}

/** Klikken optellen per winkel. */
export function sumPerShop(hits: Hit[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const h of hits) {
    const id = clickShopId(h.path);
    if (id) m.set(id, (m.get(id) ?? 0) + (h.count ?? 0));
  }
  return m;
}

/** Drie periodes samenvoegen tot één rij per winkel, meeste klikken (30 dagen) bovenaan. */
export function shopClickRows(today: Map<string, number>, week: Map<string, number>, month: Map<string, number>): ShopClicks[] {
  const ids = new Set([...month.keys(), ...week.keys(), ...today.keys()]);
  return [...ids]
    .map((id) => ({ id, name: clickShopName(id), today: today.get(id) ?? 0, week: week.get(id) ?? 0, month: month.get(id) ?? 0 }))
    .sort((a, b) => b.month - a.month || b.week - a.week || a.name.localeCompare(b.name));
}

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

/** Alle klikregels ("klik-...") in een periode, in een paar pagina's van 100. */
async function clickHits(token: string, start: string, end: string): Promise<{ hits: Hit[]; partial: boolean }> {
  const all: Hit[] = [];
  let more = true;
  for (let page = 0; page < 5 && more; page++) {
    const params: Record<string, string> = { start, end, limit: "100", filter: "klik-" };
    const ids = all.map((h) => h.path_id).filter((x): x is number => typeof x === "number");
    if (page > 0) {
      if (ids.length === 0) break;
      params.exclude_paths = ids.join(",");
    }
    let r: { hits?: Hit[]; more?: boolean };
    try {
      r = await get<{ hits?: Hit[]; more?: boolean }>(token, "/stats/hits", params);
    } catch (e) {
      if (page > 0) return { hits: all, partial: true };
      // Lukt zoeken op "klik-" niet, dan de gewone top 100 en daaruit de klikken halen.
      try {
        const plain = await get<{ hits?: Hit[]; more?: boolean }>(token, "/stats/hits", { start, end, limit: "100" });
        return { hits: (plain.hits ?? []).filter((h) => clickShopId(h.path)), partial: !!plain.more };
      } catch {
        throw e;
      }
    }
    const fresh = (r.hits ?? []).filter((h) => !all.some((a) => a.path_id !== undefined && a.path_id === h.path_id));
    all.push(...fresh);
    more = !!r.more && fresh.length > 0;
  }
  return { hits: all.filter((h) => clickShopId(h.path)), partial: more };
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
    let shopClicks: ShopClicks[] | null = null;
    let shopClicksPartial = false;
    try {
      const c30 = await clickHits(token, ago(30), end);
      const c7 = await clickHits(token, ago(7), end);
      const c1 = await clickHits(token, hourIso(startOfTodayNL(now)), end);
      shopClicks = shopClickRows(sumPerShop(c1.hits), sumPerShop(c7.hits), sumPerShop(c30.hits));
      shopClicksPartial = c30.partial || c7.partial || c1.partial;
    } catch {
      shopClicks = null;
    }
    return { ok: true, stats: { today, week, month, ...splitHits(hits.hits ?? []), shopClicks, shopClicksPartial } };
  } catch (e) {
    return { ok: false, reason: "fout", message: e instanceof Error ? e.message : undefined };
  }
}
