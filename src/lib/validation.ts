import { z } from "zod";
import { ITEM_STATUSES, TASK_PHASES, UNIT_LABELS, type ItemStatus, type TaskPhase, type Unit } from "@/lib/types";

const units = Object.keys(UNIT_LABELS) as [Unit, ...Unit[]];
const phases = TASK_PHASES.map((p) => p.id) as [TaskPhase, ...TaskPhase[]];
const statuses = ITEM_STATUSES.map((s) => s.id) as [ItemStatus, ...ItemStatus[]];
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Gebruik een geldige datum").refine((s) => !Number.isNaN(Date.parse(s)), "Ongeldige datum");
const text = (max: number) => z.string().trim().max(max, `Maximaal ${max} tekens`);

export const planInputSchema = z.object({
  partyType: z.string().max(60).nullable(),
  name: text(120).min(2, "Geef je feest een naam (minimaal 2 tekens)"),
  description: text(2000).default(""),
  date: isoDate.nullable(),
  guests: z.number().int("Aantal gasten moet een heel getal zijn").min(1, "Minimaal 1 gast").max(2000, "Maximaal 2000 gasten"),
  location: z.enum(["binnen", "buiten", "beide"], { error: "Kies binnen, buiten of beide" }),
  areaM2: z.number().positive("Ruimte moet groter dan 0 m² zijn").max(100_000).nullable().default(null),
  style: text(120).default(""),
  wishes: text(2000).default(""),
  organizer: text(60).default(""),
});

export const planLineSchema = z.object({
  articleSlug: z.string().max(80).nullable(),
  name: text(160).min(1, "Naam is verplicht"),
  category: text(80).min(1, "Categorie is verplicht"),
  qty: z.number().min(0, "Aantal kan niet negatief zijn").max(100_000),
  qtyManual: z.boolean().default(false),
  unit: z.enum(units),
  status: z.enum(statuses, { error: "Ongeldige status" }),
  done: z.boolean().default(false),
  priority: z.enum(["essentieel", "aanbevolen", "optioneel"]),
  note: text(500).default(""),
  source: z.enum(["voorstel", "handmatig", "assistent", "stijl"]),
});

export const createPlanSchema = z.object({
  input: planInputSchema,
  lines: z.array(planLineSchema).max(400).optional(),
  customCategories: z.array(text(80).min(1)).max(30).optional(),
  activities: z.array(text(200).min(2)).max(20).optional(),
});

export const planPatchSchema = planInputSchema.omit({ partyType: true }).partial();

export const itemPatchSchema = z
  .object({
    name: text(160).min(1),
    category: text(80).min(1),
    qty: z.number().min(0).max(100_000),
    qtyManual: z.boolean(),
    unit: z.enum(units),
    status: z.enum(statuses, { error: "Ongeldige status" }),
    done: z.boolean(),
    priority: z.enum(["essentieel", "aanbevolen", "optioneel"]),
    note: text(500),
  })
  .partial();

/** Wat een helper (via de helperlink) mag wijzigen aan een artikel. */
export const HELPER_ITEM_FIELDS = ["done", "status", "note"] as const;

export const taskCreateSchema = z.object({
  phase: z.enum(phases),
  title: text(200).min(2, "Omschrijf de taak"),
  description: text(1000).optional(),
  offsetDays: z.number().int().min(-365).max(60),
  assignee: text(60).optional(),
});

export const taskPatchSchema = z
  .object({
    done: z.boolean(),
    title: text(200).min(2),
    description: text(1000),
    offsetDays: z.number().int().min(-365).max(60),
    phase: z.enum(phases),
    assignee: text(60),
  })
  .partial();

/** Wat een helper mag wijzigen aan een taak. */
export const HELPER_TASK_FIELDS = ["done", "assignee"] as const;

export const assistantSchema = z.object({
  description: text(2000).min(10, "Beschrijf je feest in minimaal één zin"),
});

/** Zet een zod-fout om in een leesbare Nederlandse melding. */
export function formatZodError(err: z.ZodError): string {
  return err.issues
    .map((i) => {
      const path = i.path.join(".");
      return path ? `${path}: ${i.message}` : i.message;
    })
    .slice(0, 5)
    .join(" · ");
}

/* ---------------- Wenslijst ---------------- */
const shortText = (max: number, label: string) => z.string().trim().max(max, `${label} mag maximaal ${max} tekens zijn.`);

export const wishlistCreateSchema = z.object({
  title: shortText(80, "De titel").min(1, "Geef je wenslijst een titel."),
  forName: shortText(60, "De naam").default(""),
  surprise: z.boolean().default(false),
  planId: z.string().uuid().nullable().optional(),
});

export const wishlistPatchSchema = z
  .object({
    title: shortText(80, "De titel").min(1, "Geef je wenslijst een titel."),
    forName: shortText(60, "De naam"),
    surprise: z.boolean(),
  })
  .partial();

const wishUrl = z
  .string()
  .trim()
  .max(1000, "De link is te lang.")
  .nullable()
  .optional();

export const wishItemSchema = z.object({
  name: shortText(120, "De naam").min(1, "Vul in wat er op de wenslijst moet."),
  url: wishUrl,
  note: shortText(300, "De notitie").default(""),
  qty: z.coerce.number().int("Het aantal moet een heel getal zijn.").min(1, "Minimaal 1.").max(99, "Maximaal 99.").default(1),
});

export const wishItemPatchSchema = z
  .object({
    name: shortText(120, "De naam").min(1, "Vul in wat er op de wenslijst moet."),
    url: wishUrl,
    note: shortText(300, "De notitie"),
    qty: z.coerce.number().int().min(1).max(99),
  })
  .partial();

export const wishClaimSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("claim"), itemId: z.number().int().positive(), name: shortText(60, "Je naam").default("") }),
  z.object({ action: z.literal("unclaim"), itemId: z.number().int().positive(), claimKey: z.string().min(10).max(64) }),
]);

export const rsvpSchema = z.object({
  name: shortText(60, "Je naam").min(1, "Vul je naam in."),
  persons: z.coerce.number().int().min(1, "Minimaal 1.").max(20, "Maximaal 20.").default(1),
  coming: z.boolean(),
  message: shortText(200, "Je berichtje").default(""),
  previous: z.object({ itemId: z.number().int().positive(), claimKey: z.string().min(10).max(64) }).optional(),
});

export const textHelpSchema = z.object({
  kind: z.enum(["sinterklaasgedicht", "kaartversje", "speech", "bedankje"], { error: "Kies wat voor tekst je wilt" }),
  forWhom: text(80).min(1, "Vul in voor wie de tekst is"),
  details: text(600).default(""),
  tone: z.enum(["grappig", "lief", "netjes"]).default("lief"),
  gift: text(120).default(""),
});

/** Budget bij een planning (pakket 12): eigen bedragen, de site noemt zelf geen prijzen. */
export const budgetSchema = z.object({
  budget: z.number().min(0).max(10_000_000).nullable(),
  entries: z
    .array(z.object({ id: z.string().max(20), what: text(80).min(1), amount: z.number().min(0).max(10_000_000) }))
    .max(300, "Maximaal 300 uitgaven"),
});
