import crypto from "node:crypto";
import type { Wishlist, WishItem } from "@/lib/wishlist";
import type { Row } from "./mappers";

export const now = () => new Date().toISOString();
export const shareToken = () => crypto.randomBytes(12).toString("base64url");
export const claimKey = () => crypto.randomBytes(16).toString("base64url");

export function sameKey(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export const toWishlist = (r: Row): Wishlist => ({
  id: String(r.id),
  planId: (r.plan_id as string | null) ?? null,
  title: String(r.title),
  forName: String(r.for_name ?? ""),
  surprise: !!r.surprise,
  shareToken: String(r.share_token),
  createdAt: String(r.created_at),
  updatedAt: String(r.updated_at),
});

/** Let op: claim_key gaat nooit mee naar buiten. */
export const toWishItem = (r: Row): WishItem => ({
  id: Number(r.id),
  name: String(r.name),
  url: (r.url as string | null) ?? null,
  note: String(r.note ?? ""),
  qty: Number(r.qty),
  sort: Number(r.sort),
  claimed: !!r.claimed,
  claimedName: String(r.claimed_name ?? ""),
});
