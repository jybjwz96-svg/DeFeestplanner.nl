import { ApiError } from "./api";

/**
 * Rem tegen spam en misbruik: maximaal `max` keer per `windowMs` per bezoeker (IP-adres).
 * Werkt per serverinstantie (geheugen); genoeg om scripts en dubbelklik-stormen af te remmen.
 * Gewone bezoekers komen nooit in de buurt van deze grenzen.
 */
const buckets = new Map<string, number[]>();

export function clientIp(req: Request): string {
  return (
    req.headers.get("x-nf-client-connection-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "onbekend"
  );
}

export function rateLimit(req: Request, bucket: string, max: number, windowMs: number, now = Date.now()): void {
  const key = `${bucket}:${clientIp(req)}`;
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    buckets.set(key, recent);
    throw new ApiError(429, "Even rustig aan: je doet dit wel heel vaak achter elkaar. Probeer het over een paar minuten opnieuw.");
  }
  recent.push(now);
  buckets.set(key, recent);
  if (buckets.size > 20_000) buckets.clear();
}

/** Vaste grenzen per soort actie (ruim genoeg voor echt gebruik). */
export const LIMITS = {
  /** Alle wijzigingen samen (afvinken, opslaan, ...). Een hele groep afvinken = tientallen verzoeken. */
  schrijven: [600, 60_000],
  planMaken: [30, 60 * 60_000],
  lijstMaken: [30, 60 * 60_000],
  aanmelden: [30, 10 * 60_000],
  cadeauClaimen: [60, 10 * 60_000],
  chat: [30, 60_000],
  foto: [60, 10 * 60_000],
  inloggen: [20, 10 * 60_000],
  fout: [20, 10 * 60_000],
} as const satisfies Record<string, readonly [number, number]>;

export function limit(req: Request, kind: keyof typeof LIMITS): void {
  const [max, windowMs] = LIMITS[kind];
  rateLimit(req, kind, max, windowMs);
}

/** Alleen voor tests. */
export function resetRateLimits() {
  buckets.clear();
}
