import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getOwnerId } from "./api";
import { getAccount, type Account } from "./db/account";
import { LOGIN_HINT_COOKIE } from "./loginHint";

/**
 * Inloggen (NIET verplicht) met Google, rechtstreeks via Google (OpenID Connect).
 * Zo staat op het Google-scherm "defeestplanners.nl" en is er geen e-maildienst nodig.
 *
 * Instellen (Netlify > Environment variables):
 * - GOOGLE_CLIENT_ID en GOOGLE_CLIENT_SECRET (uit Google Cloud, zie docs/inloggen-met-google.md).
 * - AUTH_SECRET (optioneel): eigen geheim voor de inlog-cookie. Zonder wordt GOOGLE_CLIENT_SECRET gebruikt.
 *
 * Hoe het werkt: het account-id is gelijk aan de bestaande eigenaar-sleutel (cookie fp_owner).
 * Na inloggen krijgt de browser daarnaast een ondertekende cookie fp_account. Op een ander apparaat
 * inloggen = meteen al je feesten, lijsten en foto's daar.
 */
export const ACCOUNT_COOKIE = "fp_account";
export const OAUTH_COOKIE = "fp_oauth";
const SESSION_DAYS = 90;

export const googleEnabled = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export function secret(): string | null {
  return process.env.AUTH_SECRET || process.env.GOOGLE_CLIENT_SECRET || null;
}

function sign(payload: string, key: string) {
  return crypto.createHmac("sha256", key).update(`account:${payload}`).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function makeAccountValue(accountId: string, nowMs = Date.now(), key = secret()): string {
  if (!key) throw new Error("Inloggen is niet ingesteld.");
  const exp = Math.floor(nowMs / 1000) + SESSION_DAYS * 86400;
  return `${accountId}.${exp}.${sign(`${accountId}.${exp}`, key)}`;
}

/** Geeft het account-id terug als de cookie echt en nog geldig is. */
export function verifyAccountValue(value: string | undefined, nowMs = Date.now(), key = secret()): string | null {
  if (!value || !key) return null;
  const [id, exp, sig] = value.split(".");
  if (!id || !/^[0-9a-f-]{36}$/i.test(id) || !sig) return null;
  const e = Number(exp);
  if (!Number.isInteger(e) || e < nowMs / 1000) return null;
  return safeEqual(sig, sign(`${id}.${exp}`, key)) ? id : null;
}

export async function setAccountCookie(accountId: string) {
  const jar = await cookies();
  jar.set(ACCOUNT_COOKIE, makeAccountValue(accountId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
  jar.set(LOGIN_HINT_COOKIE, "1", { httpOnly: false, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_DAYS * 86400 });
}

export async function clearAccountCookies() {
  const jar = await cookies();
  jar.delete(ACCOUNT_COOKIE);
  jar.delete(LOGIN_HINT_COOKIE);
}

/**
 * Ingelogd account-id, of null. Alleen geldig als de eigenaar-cookie bij hetzelfde account hoort
 * (wie op dit apparaat een andere eigenaar-link opende, is daarmee uitgelogd).
 */
export async function getAccountId(): Promise<string | null> {
  const id = verifyAccountValue((await cookies()).get(ACCOUNT_COOKIE)?.value);
  if (!id) return null;
  const owner = await getOwnerId();
  return owner === id ? id : null;
}

/** Het ingelogde account (of null). Fouten (bv. tabel nog niet aangemaakt) = niet ingelogd. */
export async function currentAccount(): Promise<Account | null> {
  const id = await getAccountId();
  if (!id) return null;
  return getAccount(id).catch(() => null);
}

/* ---------------- Google OpenID Connect ---------------- */

export interface OAuthState {
  state: string;
  verifier: string;
  back: string;
  newsletter: boolean;
}

/** Alleen eigen, relatieve paden als terugadres (geen open redirect). */
export function safeBack(v: string | null | undefined): string {
  if (!v || !v.startsWith("/") || v.startsWith("//") || v.startsWith("/\\") || v.length > 200) return "/account";
  return v;
}

export function newOAuthState(back: string, newsletter: boolean): OAuthState {
  return { state: crypto.randomBytes(16).toString("base64url"), verifier: crypto.randomBytes(32).toString("base64url"), back: safeBack(back), newsletter };
}

export function googleAuthUrl(s: OAuthState, redirectUri: string): string {
  const challenge = crypto.createHash("sha256").update(s.verifier).digest("base64url");
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state: s.state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

export interface GoogleUser {
  sub: string;
  email: string;
  name: string;
}

/** Lees de gegevens uit het id_token. Het token komt rechtstreeks (via HTTPS) van Google zelf. */
export function readIdToken(idToken: string, clientId: string, nowMs = Date.now()): GoogleUser | null {
  const part = idToken.split(".")[1];
  if (!part) return null;
  let p: Record<string, unknown>;
  try {
    p = JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  const issOk = p.iss === "https://accounts.google.com" || p.iss === "accounts.google.com";
  const audOk = p.aud === clientId || (Array.isArray(p.aud) && p.aud.includes(clientId));
  const expOk = typeof p.exp === "number" && p.exp * 1000 > nowMs - 60_000;
  if (!issOk || !audOk || !expOk || typeof p.sub !== "string" || !p.sub) return null;
  const email = typeof p.email === "string" && p.email_verified !== false ? p.email : "";
  const name = typeof p.given_name === "string" ? p.given_name : typeof p.name === "string" ? p.name : "";
  return { sub: p.sub, email, name };
}

export async function exchangeGoogleCode(code: string, verifier: string, redirectUri: string): Promise<GoogleUser | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID ?? "";
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("[inloggen] Google gaf een fout:", res.status, (await res.text().catch(() => "")).slice(0, 300));
    return null;
  }
  const data = (await res.json()) as { id_token?: string };
  return data.id_token ? readIdToken(data.id_token, clientId) : null;
}

/** Terugkeeradres bij Google: altijd het adres waarop de bezoeker nu is (live of testversie). */
export function callbackUrl(req: Request): string {
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? new URL(req.url).host;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto.split(",")[0]}://${host.split(",")[0]}/api/auth/google/callback`;
}

/** Voor API-routes: alleen voor ingelogde gebruikers. */
export async function requireAccountId(): Promise<string> {
  const { ApiError } = await import("./api");
  const id = await getAccountId();
  if (!id) throw new ApiError(401, "Log eerst in om dit te gebruiken. Inloggen is gratis en niet verplicht.");
  return id;
}

/** Hoort deze planning bij het ingelogde account? (voor koppelingen zoals herinneringen en verlanglijst) */
export async function ownsPlan(accountId: string, planId: string | null): Promise<boolean> {
  if (!planId) return true;
  const { getPlanAccess } = await import("./db/plans");
  const a = await getPlanAccess(planId);
  return !!a && a.ownerId === accountId;
}
