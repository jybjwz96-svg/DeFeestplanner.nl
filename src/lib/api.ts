import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { z } from "zod";
import { formatZodError } from "./validation";
import { getPlanOwner } from "./db/plans";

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
  (await cookies()).set(OWNER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365 * 2,
  });
  return id;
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
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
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

/** Controleer of de huidige bezoeker eigenaar is van de planning. */
export async function requireOwner(planId: string): Promise<void> {
  const owner = await getPlanOwner(planId);
  if (!owner) throw new ApiError(404, "Deze planning bestaat niet (meer).");
  const me = await getOwnerId();
  if (me !== owner) throw new ApiError(403, "Je kunt alleen je eigen planning wijzigen.");
}

export function parseId(v: string): number {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw new ApiError(400, "Ongeldig id.");
  return n;
}
