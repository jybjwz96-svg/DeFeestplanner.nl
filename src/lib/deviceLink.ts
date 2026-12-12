import crypto from "node:crypto";
import "server-only";
import { secret } from "./auth";

/**
 * Persoonlijke link om je planningen op een ander apparaat te openen.
 * Vroeger stond je vaste sleutel in de link (werkte voor altijd). Nu is de link ondertekend,
 * 30 dagen geldig en in te trekken: met "Nieuwe link maken" gaat het versienummer omhoog
 * en werken alle oudere links niet meer.
 */
export const DEVICE_LINK_DAYS = 30;
const PREFIX = "v1";

function sign(payload: string, key: string) {
  return crypto.createHmac("sha256", key).update(`apparaat:${payload}`).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function makeDeviceToken(ownerId: string, version: number, nowMs = Date.now(), key = secret()): string | null {
  if (!key) return null;
  const exp = Math.floor(nowMs / 1000) + DEVICE_LINK_DAYS * 86400;
  const payload = `${PREFIX}.${ownerId}.${version}.${exp}`;
  return `${payload}.${sign(payload, key)}`;
}

export type DeviceToken = { ownerId: string; version: number } | { error: "verlopen" | "ongeldig" };

export function readDeviceToken(token: string, nowMs = Date.now(), key = secret()): DeviceToken {
  const parts = token.split(".");
  if (!key || parts.length !== 5 || parts[0] !== PREFIX) return { error: "ongeldig" };
  const [, ownerId, v, exp, sig] = parts;
  if (!/^[a-f0-9-]{36}$/.test(ownerId) || !/^\d{1,6}$/.test(v) || !/^\d{1,12}$/.test(exp)) return { error: "ongeldig" };
  if (!safeEqual(sig, sign(`${PREFIX}.${ownerId}.${v}.${exp}`, key))) return { error: "ongeldig" };
  if (Number(exp) < nowMs / 1000) return { error: "verlopen" };
  return { ownerId, version: Number(v) };
}
