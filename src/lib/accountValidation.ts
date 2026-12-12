import { z } from "zod";
import { validDayMonth } from "./birthdays";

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
});
