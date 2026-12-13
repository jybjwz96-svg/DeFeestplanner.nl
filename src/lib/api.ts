import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { z } from "zod";
import { formatZodError } from "./validation";
import { getPlanAccess } from "./db/plans";
import type { AccessLevel } from "./types";

/**
 * Eenvoudig eigenaarschap zonder account: elke bezoeker krijgt een willekeurige,
 * HttpOnly eigenaar-cookie. Alleen met die cookie kan een planning worden gewijzigd.
 * Anderen kunnen een planning alleen bekijken via de aparte deellink.
 */
export const OWNER_COOKIE = "fp_owner";

export async function getOwnerId(): Promise<string | null> {
  const v = (await cookies()).get(OWNER_COOKIE)?.value;
  return v && /^[a-f0-9-]{36}$/.test(v) ? v : null;
}

export async function ensureOwnerId(): Promise<string> {
  const existing = await getOwnerId();
  if (existing) return existing;
  const id = crypto.randomUUID();
  await setOwnerId(id);
  return id;
}

/** Zet de eigenaar-cookie, bijvoorbeeld na het openen van je persoonlijke link op een ander apparaat. */
export async function setOwnerId(id: string): Promise<void> {
  (await cookies()).set(OWNER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365 * 2,
  });
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

/** Wrapper die fouten omzet in nette JSON-antwoorden. */
/**
 * Onderhoud dat we beloven in de privacyverklaring: foto's van de fotomuur na 30 dagen weg.
 * Draait hooguit eens per 6 uur per serverinstantie mee met een gewone aanvraag, zodat het ook
 * gebeurt als niemand de fotomuur opent. Een fout hier mag de aanvraag zelf nooit breken.
 */
let lastHousekeeping = 0;
async function housekeeping() {
  const now = Date.now();
  if (now - lastHousekeeping < 6 * 3600_000) return;
  lastHousekeeping = now;
  try {
    const { purgeExpiredPhotos } = await import("./photoStore");
    await purgeExpiredPhotos(now);
  } catch (e) {
    console.error("[onderhoud] foto's opruimen", e);
  }
}

export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      const req = args[0];
      if (req instanceof Request && req.method !== "GET" && req.method !== "HEAD") {
        const { limit } = await import("./rateLimit");
        limit(req, "schrijven");
      }
      await housekeeping();
      return await fn(...args);
    } catch (e) {
      if (e instanceof ApiError) return json({ error: e.message }, e.status);
      console.error("[api]", e);
      return json({ error: "Er ging iets mis aan onze kant. Probeer het opnieuw." }, 500);
    }
  };
}

export async function parseBody<T extends z.ZodType>(req: Request, schema: T): Promise<z.infer<T>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new ApiError(400, "Ongeldige aanvraag (geen geldige JSON).");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new ApiError(422, formatZodError(parsed.error));
  return parsed.data;
}

/** Header waarmee helpers (via de helperlink) wijzigingen mogen doen. */
export const HELPER_HEADER = "x-helper-token";

function sameToken(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

/**
 * Bepaal wie de bezoeker is voor deze planning:
 * - "eigenaar": eigenaar-cookie komt overeen (alles mag);
 * - "helper": geldige helperlink-token in de header (artikelen en taken bijwerken);
 * Anders 403. Met minimum "eigenaar" zijn helpers niet genoeg.
 */
export async function requireAccess(planId: string, req: Request, minimum: "helper" | "eigenaar"): Promise<AccessLevel> {
  const access = await getPlanAccess(planId);
  if (!access) throw new ApiError(404, "Deze planning bestaat niet (meer).");
  const me = await getOwnerId();
  if (me && me === access.ownerId) return "eigenaar";
  const helper = req.headers.get(HELPER_HEADER);
  if (minimum === "helper" && helper && access.editToken && sameToken(helper, access.editToken)) return "helper";
  throw new ApiError(403, minimum === "eigenaar" ? "Alleen de organisator kan dit wijzigen." : "Je hebt geen toegang om deze planning te wijzigen.");
}

/** Alleen de eigenaar (voor pagina's zonder request-object). */
export async function isOwner(planId: string): Promise<boolean> {
  const access = await getPlanAccess(planId);
  const me = await getOwnerId();
  return !!access && !!me && me === access.ownerId;
}

export function parseId(v: string): number {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw new ApiError(400, "Ongeldig id.");
  return n;
}
