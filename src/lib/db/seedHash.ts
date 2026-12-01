import { ARTICLES } from "@/data/articles";
import { CATEGORIES } from "@/data/categories";
import { PARTY_TYPES } from "@/data/partyTypes";

/** Vingerafdruk van de catalogus in src/data; verandert zodra de bronbestanden wijzigen. */
export function catalogHash(): string {
  const s = JSON.stringify([CATEGORIES, ARTICLES, PARTY_TYPES]);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${s.length}-${(h >>> 0).toString(16)}`;
}
