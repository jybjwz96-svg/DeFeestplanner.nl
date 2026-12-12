import { z } from "zod";
import { validDayMonth } from "./birthdays";
import { PAGE_EMOJIS, PAGE_THEMES } from "./partyPageTheme";

/** Invoer voor "Mijn mensen" (verjaardag + cadeau-geheugen). */
const idea = z.object({
  id: z.string().min(1).max(40),
  text: z.string().trim().min(1).max(120),
  givenYear: z.number().int().min(1900).max(2100).nullable(),
});

export const personSchema = z
  .object({
    name: z.string().trim().min(1, "Vul een naam in.").max(60),
    relation: z.string().trim().max(40).default(""),
    birthDay: z.number().int().min(1).max(31).nullable().default(null),
    birthMonth: z.number().int().min(1).max(12).nullable().default(null),
    birthYear: z.number().int().min(1900).max(2100).nullable().default(null),
    notes: z.string().trim().max(500).default(""),
    ideas: z.array(idea).max(50).default([]),
  })
  .refine((p) => (p.birthDay === null) === (p.birthMonth === null), { message: "Vul zowel dag als maand in (of allebei leeg)." })
  .refine((p) => p.birthDay === null || p.birthMonth === null || validDayMonth(p.birthDay, p.birthMonth), { message: "Deze datum bestaat niet." });

export const favoriteSchema = z.object({
  path: z
    .string()
    .max(200)
    .regex(/^\/[a-z0-9\-/]*$/i, "Ongeldige pagina."),
  title: z.string().trim().min(1).max(120),
  kind: z.string().trim().max(40).default(""),
  on: z.boolean(),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(10).nullable(),
  good: z.string().trim().max(1000).default(""),
  better: z.string().trim().max(1000).default(""),
  notes: z.string().trim().max(2000).default(""),
  finished: z.boolean().default(false),
});

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Kies een datum.");
const hhmm = z.union([z.literal(""), z.string().regex(/^[0-2]\d:[0-5]\d$/, "Ongeldige tijd.")]);
const uuidOrNull = z.string().regex(/^[0-9a-f-]{36}$/i).nullable().default(null);
const httpsUrl = z
  .string()
  .trim()
  .max(1000)
  .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v.replace(/^http:\/\//i, "https://")))
  .refine((v) => !v || /^https:\/\/[^\s/]+\.[^\s]+$/i.test(v), "Ongeldige link.")
  .transform((v) => v || null);

export const reminderSchema = z.object({
  planId: uuidOrNull,
  title: z.string().trim().min(1, "Waar moet je aan denken?").max(120),
  kind: z.enum(["inkopen", "uitnodigingen", "reserveren", "voorbereiden", "overig"]).default("overig"),
  date: isoDate,
  time: hhmm.default(""),
  alertDays: z.number().int().min(0).max(30).default(1),
  done: z.boolean().default(false),
});

export const wishSchema = z.object({
  planId: uuidOrNull,
  title: z.string().trim().min(1, "Vul in wat je wilt hebben.").max(160),
  url: z.union([httpsUrl, z.null()]).default(null),
  imageUrl: z.union([httpsUrl, z.null()]).default(null),
  note: z.string().trim().max(300).default(""),
  bought: z.boolean().default(false),
});

export const partyPageSchema = z.object({
  published: z.boolean().default(true),
  data: z.object({
    title: z.string().trim().max(120).default(""),
    intro: z.string().trim().max(160).default(""),
    time: hhmm.default(""),
    endTime: hhmm.default(""),
    location: z.string().trim().max(200).default(""),
    description: z.string().trim().max(2000).default(""),
    program: z.array(z.object({ time: hhmm.default(""), text: z.string().trim().min(1).max(160) })).max(20).default([]),
    practical: z.string().trim().max(1500).default(""),
    showRsvp: z.boolean().default(true),
    showWishlist: z.boolean().default(true),
    showPhotoWall: z.boolean().default(false),
    theme: z.enum(PAGE_THEMES.map((t) => t.id) as [string, ...string[]]).default("feest"),
    emoji: z.union([z.enum(PAGE_EMOJIS), z.literal("")]).default("🎉"),
  }),
});

/** Mijn profiel: alles vrijwillig. */
export const PROFILE_AVATARS = ["🎉", "🥳", "🎈", "🎂", "🍰", "🎁", "🪅", "🦄", "🦖", "🌸", "🌻", "⭐", "🐶", "🐱", "🦊", "🐼", "🍕", "🎸", "⚽", "🏖️"] as const;

export const profileSchema = z
  .object({
    displayName: z.string().trim().max(40).default(""),
    avatar: z.union([z.enum(PROFILE_AVATARS), z.literal("")]).default(""),
    city: z.string().trim().max(60).default(""),
    birthDay: z.number().int().min(1).max(31).nullable().default(null),
    birthMonth: z.number().int().min(1).max(12).nullable().default(null),
    birthYear: z.number().int().min(1900).max(2100).nullable().default(null),
    about: z.string().trim().max(300).default(""),
    favoriteParty: z.string().trim().max(60).default(""),
    shareCity: z.boolean().default(false),
    shareBirthday: z.boolean().default(true),
  })
  .refine((p) => (p.birthDay === null) === (p.birthMonth === null), { message: "Vul zowel dag als maand in (of allebei leeg)." })
  .refine((p) => p.birthDay === null || p.birthMonth === null || validDayMonth(p.birthDay, p.birthMonth), { message: "Deze datum bestaat niet." });

/** Chatbericht in een feest. */
export const messageSchema = z.object({ text: z.string().trim().min(1, "Typ eerst een bericht.").max(1000, "Maximaal 1000 tekens.") });
