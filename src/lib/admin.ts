import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

/**
 * Beheer (alleen voor de eigenaar van de site): inloggen met één wachtwoord uit de
 * omgevingsvariabele ADMIN_PASSWORD (in Netlify instellen). Na het inloggen krijgt de
 * browser een ondertekende, HttpOnly cookie die 7 dagen geldig is.
 * Wordt het wachtwoord gewijzigd, dan zijn alle bestaande inlogs direct ongeldig.
 */
export const ADMIN_COOKIE = "fp_beheer";
const MAX_AGE_S = 60 * 60 * 24 * 7;
export const MIN_PASSWORD_LENGTH = 10;

function password(): string | null {
  const p = process.env.ADMIN_PASSWORD;
  return p && p.length >= MIN_PASSWORD_LENGTH ? p : null;
}

/** Is beheer ingeschakeld (wachtwoord ingesteld en lang genoeg)? */
export const adminEnabled = () => password() !== null;

function sign(expires: number, pw: string): string {
  return crypto.createHmac("sha256", pw).update(`beheer:${expires}`).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function checkPassword(input: string): boolean {
  const pw = password();
  return !!pw && safeEqual(input, pw);
}

export function makeSessionValue(now = Date.now()): string {
  const pw = password();
  if (!pw) throw new Error("ADMIN_PASSWORD is niet ingesteld.");
  const expires = Math.floor(now / 1000) + MAX_AGE_S;
  return `${expires}.${sign(expires, pw)}`;
}

export function verifySessionValue(value: string | undefined, now = Date.now()): boolean {
  const pw = password();
  if (!pw || !value) return false;
  const [exp, sig] = value.split(".");
  const expires = Number(exp);
  if (!Number.isInteger(expires) || !sig || expires < now / 1000) return false;
  return safeEqual(sig, sign(expires, pw));
}

export async function isAdmin(): Promise<boolean> {
  return verifySessionValue((await cookies()).get(ADMIN_COOKIE)?.value);
}

export async function setAdminCookie() {
  (await cookies()).set(ADMIN_COOKIE, makeSessionValue(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function clearAdminCookie() {
  (await cookies()).delete(ADMIN_COOKIE);
}

/** Doorsturen na een formulier-POST (303, relatieve link, zodat cookies gewoon meegaan). */
export function goTo(path: string): Response {
  return new Response(null, { status: 303, headers: { Location: path } });
}
