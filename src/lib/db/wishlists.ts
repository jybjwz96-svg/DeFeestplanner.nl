import type { Wishlist, WishItem, WishlistDetail } from "@/lib/wishlist";
import { usingSupabase } from "./backend";

/** Wenslijsten in de actieve database (Supabase in productie, SQLite lokaal). */
export interface NewWishlist {
  planId: string | null;
  title: string;
  forName: string;
  surprise: boolean;
}
export type WishlistPatch = Partial<Pick<Wishlist, "title" | "forName" | "surprise">>;
export type NewWishItem = Pick<WishItem, "name" | "url" | "note" | "qty">;
export type WishItemPatch = Partial<NewWishItem>;

export type ClaimResult = { ok: true; claimKey: string } | { ok: false; reason: "niet_gevonden" | "al_afgestreept" };

export interface WishlistRepo {
  createWishlist(ownerId: string, w: NewWishlist): Promise<Wishlist> | Wishlist;
  getWishlist(id: string): Promise<WishlistDetail | null> | WishlistDetail | null;
  getWishlistByToken(token: string): Promise<WishlistDetail | null> | WishlistDetail | null;
  getWishlistOwner(id: string): Promise<string | null> | string | null;
  listWishlists(ownerId: string): Promise<(Wishlist & { itemCount: number })[]> | (Wishlist & { itemCount: number })[];
  updateWishlist(id: string, patch: WishlistPatch): Promise<void> | void;
  deleteWishlist(id: string): Promise<void> | void;
  addWishItem(listId: string, item: NewWishItem): Promise<WishItem> | WishItem;
  updateWishItem(listId: string, itemId: number, patch: WishItemPatch): Promise<WishItem | null> | WishItem | null;
  deleteWishItem(listId: string, itemId: number): Promise<boolean> | boolean;
  claimWishItem(listId: string, itemId: number, name: string): Promise<ClaimResult> | ClaimResult;
  unclaimWishItem(listId: string, itemId: number, claimKey: string): Promise<boolean> | boolean;
}

const repo = async (): Promise<WishlistRepo> => (usingSupabase() ? import("./supabase/wishlists") : import("./sqlite/wishlists"));

export const isUuid = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

export async function createWishlist(ownerId: string, w: NewWishlist) {
  return (await repo()).createWishlist(ownerId, w);
}
export async function getWishlist(id: string) {
  return isUuid(id) ? (await repo()).getWishlist(id) : null;
}
export async function getWishlistByToken(token: string) {
  return /^[A-Za-z0-9_-]{8,64}$/.test(token) ? (await repo()).getWishlistByToken(token) : null;
}
export async function getWishlistOwner(id: string) {
  return isUuid(id) ? (await repo()).getWishlistOwner(id) : null;
}
export async function listWishlists(ownerId: string) {
  return (await repo()).listWishlists(ownerId);
}
export async function updateWishlist(id: string, patch: WishlistPatch) {
  return (await repo()).updateWishlist(id, patch);
}
export async function deleteWishlist(id: string) {
  return (await repo()).deleteWishlist(id);
}
export async function addWishItem(listId: string, item: NewWishItem) {
  return (await repo()).addWishItem(listId, item);
}
export async function updateWishItem(listId: string, itemId: number, patch: WishItemPatch) {
  return (await repo()).updateWishItem(listId, itemId, patch);
}
export async function deleteWishItem(listId: string, itemId: number) {
  return (await repo()).deleteWishItem(listId, itemId);
}
export async function claimWishItem(listId: string, itemId: number, name: string) {
  return (await repo()).claimWishItem(listId, itemId, name);
}
export async function unclaimWishItem(listId: string, itemId: number, claimKey: string) {
  return (await repo()).unclaimWishItem(listId, itemId, claimKey);
}
