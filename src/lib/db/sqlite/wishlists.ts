import crypto from "node:crypto";
import type { Wishlist, WishItem, WishlistDetail } from "@/lib/wishlist";
import type { Row } from "../mappers";
import type { ClaimResult, NewWishItem, NewWishlist, WishItemPatch, WishlistPatch } from "../wishlists";
import { claimKey, now, sameKey, shareToken, toWishItem, toWishlist } from "../wishlistRows";
import { getDb } from "./index";

const touch = (id: string) => getDb().prepare("UPDATE wishlists SET updated_at = ? WHERE id = ?").run(now(), id);

export function createWishlist(ownerId: string, w: NewWishlist): Wishlist {
  const id = crypto.randomUUID();
  const ts = now();
  getDb()
    .prepare("INSERT INTO wishlists (id, owner_id, plan_id, title, for_name, surprise, share_token, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(id, ownerId, w.planId, w.title, w.forName, w.surprise ? 1 : 0, shareToken(), ts, ts);
  return getWishlist(id)!.list;
}

function detail(r: Row | undefined): WishlistDetail | null {
  if (!r) return null;
  const items = getDb().prepare("SELECT * FROM wishlist_items WHERE wishlist_id = ? ORDER BY sort, id").all(String(r.id)) as Row[];
  return { list: toWishlist(r), items: items.map(toWishItem) };
}

export function getWishlist(id: string): WishlistDetail | null {
  return detail(getDb().prepare("SELECT * FROM wishlists WHERE id = ?").get(id) as Row | undefined);
}

export function getWishlistByToken(token: string): WishlistDetail | null {
  return detail(getDb().prepare("SELECT * FROM wishlists WHERE share_token = ?").get(token) as Row | undefined);
}

export function getWishlistOwner(id: string): string | null {
  const r = getDb().prepare("SELECT owner_id FROM wishlists WHERE id = ?").get(id) as Row | undefined;
  return r ? String(r.owner_id) : null;
}

export function listWishlists(ownerId: string): (Wishlist & { itemCount: number })[] {
  const rows = getDb()
    .prepare("SELECT w.*, (SELECT COUNT(*) FROM wishlist_items i WHERE i.wishlist_id = w.id) AS item_count FROM wishlists w WHERE owner_id = ? ORDER BY updated_at DESC")
    .all(ownerId) as Row[];
  return rows.map((r) => ({ ...toWishlist(r), itemCount: Number(r.item_count) }));
}

export function updateWishlist(id: string, patch: WishlistPatch): void {
  const sets: string[] = [];
  const vals: (string | number)[] = [];
  if (patch.title !== undefined) (sets.push("title = ?"), vals.push(patch.title));
  if (patch.forName !== undefined) (sets.push("for_name = ?"), vals.push(patch.forName));
  if (patch.surprise !== undefined) (sets.push("surprise = ?"), vals.push(patch.surprise ? 1 : 0));
  sets.push("updated_at = ?");
  vals.push(now());
  getDb().prepare(`UPDATE wishlists SET ${sets.join(", ")} WHERE id = ?`).run(...vals, id);
}

export function deleteWishlist(id: string): void {
  getDb().prepare("DELETE FROM wishlists WHERE id = ?").run(id);
}

export function addWishItem(listId: string, item: NewWishItem): WishItem {
  const db = getDb();
  const max = db.prepare("SELECT COALESCE(MAX(sort), -1) AS m FROM wishlist_items WHERE wishlist_id = ?").get(listId) as Row;
  const r = db
    .prepare("INSERT INTO wishlist_items (wishlist_id, name, url, note, qty, sort) VALUES (?, ?, ?, ?, ?, ?)")
    .run(listId, item.name, item.url, item.note, item.qty, Number(max.m) + 1);
  touch(listId);
  return toWishItem(db.prepare("SELECT * FROM wishlist_items WHERE id = ?").get(Number(r.lastInsertRowid)) as Row);
}

export function updateWishItem(listId: string, itemId: number, patch: WishItemPatch): WishItem | null {
  const db = getDb();
  const sets: string[] = [];
  const vals: (string | number | null)[] = [];
  for (const k of ["name", "url", "note", "qty"] as const) {
    if (patch[k] !== undefined) {
      sets.push(`${k} = ?`);
      vals.push(patch[k] as string | number | null);
    }
  }
  if (sets.length) db.prepare(`UPDATE wishlist_items SET ${sets.join(", ")} WHERE id = ? AND wishlist_id = ?`).run(...vals, itemId, listId);
  touch(listId);
  const r = db.prepare("SELECT * FROM wishlist_items WHERE id = ? AND wishlist_id = ?").get(itemId, listId) as Row | undefined;
  return r ? toWishItem(r) : null;
}

export function deleteWishItem(listId: string, itemId: number): boolean {
  const r = getDb().prepare("DELETE FROM wishlist_items WHERE id = ? AND wishlist_id = ?").run(itemId, listId);
  touch(listId);
  return Number(r.changes) > 0;
}

export function claimWishItem(listId: string, itemId: number, name: string): ClaimResult {
  const key = claimKey();
  const r = getDb()
    .prepare("UPDATE wishlist_items SET claimed = 1, claimed_name = ?, claim_key = ?, claimed_at = ? WHERE id = ? AND wishlist_id = ? AND claimed = 0")
    .run(name, key, now(), itemId, listId);
  if (Number(r.changes) > 0) return { ok: true, claimKey: key };
  const exists = getDb().prepare("SELECT 1 FROM wishlist_items WHERE id = ? AND wishlist_id = ?").get(itemId, listId);
  return { ok: false, reason: exists ? "al_afgestreept" : "niet_gevonden" };
}

export function unclaimWishItem(listId: string, itemId: number, key: string): boolean {
  const db = getDb();
  const r = db.prepare("SELECT claim_key FROM wishlist_items WHERE id = ? AND wishlist_id = ? AND claimed = 1").get(itemId, listId) as Row | undefined;
  if (!r?.claim_key || !sameKey(String(r.claim_key), key)) return false;
  db.prepare("UPDATE wishlist_items SET claimed = 0, claimed_name = '', claim_key = NULL, claimed_at = NULL WHERE id = ? AND wishlist_id = ?").run(itemId, listId);
  return true;
}
