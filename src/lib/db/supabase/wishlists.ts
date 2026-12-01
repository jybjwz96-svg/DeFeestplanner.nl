import crypto from "node:crypto";
import type { Wishlist, WishItem, WishlistDetail } from "@/lib/wishlist";
import type { Row } from "../mappers";
import type { ClaimResult, NewWishItem, NewWishlist, WishItemPatch, WishlistPatch } from "../wishlists";
import { claimKey, now, sameKey, shareToken, toWishItem, toWishlist } from "../wishlistRows";
import { check, supabase } from "./client";

async function touch(id: string) {
  check(await supabase().from("wishlists").update({ updated_at: now() }).eq("id", id), "wenslijst bijwerken");
}

export async function createWishlist(ownerId: string, w: NewWishlist): Promise<Wishlist> {
  const ts = now();
  const r = check(
    await supabase()
      .from("wishlists")
      .insert({ id: crypto.randomUUID(), owner_id: ownerId, plan_id: w.planId, title: w.title, for_name: w.forName, surprise: w.surprise, share_token: shareToken(), created_at: ts, updated_at: ts })
      .select()
      .single(),
    "wenslijst aanmaken",
  ) as Row;
  return toWishlist(r);
}

async function detail(r: Row | null): Promise<WishlistDetail | null> {
  if (!r) return null;
  const items = check(await supabase().from("wishlist_items").select("*").eq("wishlist_id", r.id).order("sort").order("id"), "wensen lezen") as Row[];
  return { list: toWishlist(r), items: items.map(toWishItem) };
}

export async function getWishlist(id: string): Promise<WishlistDetail | null> {
  return detail(check(await supabase().from("wishlists").select("*").eq("id", id).maybeSingle(), "wenslijst lezen") as Row | null);
}

export async function getWishlistByToken(token: string): Promise<WishlistDetail | null> {
  return detail(check(await supabase().from("wishlists").select("*").eq("share_token", token).maybeSingle(), "wenslijst lezen") as Row | null);
}

export async function getWishlistOwner(id: string): Promise<string | null> {
  const r = check(await supabase().from("wishlists").select("owner_id").eq("id", id).maybeSingle(), "wenslijst lezen") as Row | null;
  return r ? String(r.owner_id) : null;
}

export async function listWishlists(ownerId: string): Promise<(Wishlist & { itemCount: number })[]> {
  const rows = check(
    await supabase().from("wishlists").select("*, wishlist_items(count)").eq("owner_id", ownerId).order("updated_at", { ascending: false }),
    "wenslijsten lezen",
  ) as Row[];
  return rows.map((r) => ({ ...toWishlist(r), itemCount: Number((r.wishlist_items as { count: number }[] | undefined)?.[0]?.count ?? 0) }));
}

export async function updateWishlist(id: string, patch: WishlistPatch): Promise<void> {
  const row: Row = { updated_at: now() };
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.forName !== undefined) row.for_name = patch.forName;
  if (patch.surprise !== undefined) row.surprise = patch.surprise;
  check(await supabase().from("wishlists").update(row).eq("id", id), "wenslijst bijwerken");
}

export async function deleteWishlist(id: string): Promise<void> {
  check(await supabase().from("wishlists").delete().eq("id", id), "wenslijst verwijderen");
}

export async function addWishItem(listId: string, item: NewWishItem): Promise<WishItem> {
  const db = supabase();
  const last = check(await db.from("wishlist_items").select("sort").eq("wishlist_id", listId).order("sort", { ascending: false }).limit(1), "wensen lezen") as Row[];
  const sort = last.length ? Number(last[0].sort) + 1 : 0;
  const r = check(await db.from("wishlist_items").insert({ wishlist_id: listId, ...item, sort }).select().single(), "wens toevoegen") as Row;
  await touch(listId);
  return toWishItem(r);
}

export async function updateWishItem(listId: string, itemId: number, patch: WishItemPatch): Promise<WishItem | null> {
  const row: Row = {};
  for (const k of ["name", "url", "note", "qty"] as const) if (patch[k] !== undefined) row[k] = patch[k];
  const q = supabase().from("wishlist_items");
  const r = Object.keys(row).length
    ? (check(await q.update(row).eq("id", itemId).eq("wishlist_id", listId).select().maybeSingle(), "wens bijwerken") as Row | null)
    : (check(await q.select("*").eq("id", itemId).eq("wishlist_id", listId).maybeSingle(), "wens lezen") as Row | null);
  await touch(listId);
  return r ? toWishItem(r) : null;
}

export async function deleteWishItem(listId: string, itemId: number): Promise<boolean> {
  const r = check(await supabase().from("wishlist_items").delete().eq("id", itemId).eq("wishlist_id", listId).select("id"), "wens verwijderen") as Row[];
  await touch(listId);
  return r.length > 0;
}

export async function claimWishItem(listId: string, itemId: number, name: string): Promise<ClaimResult> {
  const key = claimKey();
  // Alleen afstrepen als nog niemand het deed (voorwaarde in de update zelf, dus geen dubbele claims)
  const r = check(
    await supabase()
      .from("wishlist_items")
      .update({ claimed: true, claimed_name: name, claim_key: key, claimed_at: now() })
      .eq("id", itemId)
      .eq("wishlist_id", listId)
      .eq("claimed", false)
      .select("id"),
    "cadeau afstrepen",
  ) as Row[];
  if (r.length) return { ok: true, claimKey: key };
  const exists = check(await supabase().from("wishlist_items").select("id").eq("id", itemId).eq("wishlist_id", listId).maybeSingle(), "wens lezen");
  return { ok: false, reason: exists ? "al_afgestreept" : "niet_gevonden" };
}

export async function unclaimWishItem(listId: string, itemId: number, key: string): Promise<boolean> {
  const db = supabase();
  const r = check(await db.from("wishlist_items").select("claim_key").eq("id", itemId).eq("wishlist_id", listId).eq("claimed", true).maybeSingle(), "wens lezen") as Row | null;
  if (!r?.claim_key || !sameKey(String(r.claim_key), key)) return false;
  check(
    await db.from("wishlist_items").update({ claimed: false, claimed_name: "", claim_key: null, claimed_at: null }).eq("id", itemId).eq("wishlist_id", listId),
    "afstrepen ongedaan maken",
  );
  return true;
}
