import { z } from "zod";
import { TASK_PHASES, UNIT_LABELS, type TaskPhase, type Unit } from "@/lib/types";

const units = Object.keys(UNIT_LABELS) as [Unit, ...Unit[]];
const phases = TASK_PHASES.map((p) => p.id) as [TaskPhase, ...TaskPhase[]];
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Gebruik een geldige datum").refine((s) => !Number.isNaN(Date.parse(s)), "Ongeldige datum");
const text = (max: number) => z.string().trim().max(max, `Maximaal ${max} tekens`);

export const planInputSchema = z.object({
  partyType: z.string().max(60).nullable(),
  name: text(120).min(2, "Geef je feest een naam (minimaal 2 tekens)"),
  description: text(2000).default(""),
  date: isoDate.nullable(),
  guests: z.number().int("Aantal gasten moet een heel getal zijn").min(1, "Minimaal 1 gast").max(2000, "Maximaal 2000 gasten"),
  location: z.enum(["binnen", "buiten", "beide"], { error: "Kies binnen, buiten of beide" }),
  budget: z.number().min(0, "Budget kan niet negatief zijn").max(1_000_000),
  style: text(120).default(""),
  sourcing: z.enum(["kopen", "huren", "mix"], { error: "Kies kopen, huren of combineren" }),
  wishes: text(2000).default(""),
});

export const planLineSchema = z.object({
  articleSlug: z.string().max(80).nullable(),
  name: text(160).min(1, "Naam is verplicht"),
  category: text(80).min(1, "Categorie is verplicht"),
  qty: z.number().min(0).max(100_000),
  unit: z.enum(units),
  acquisition: z.enum(["kopen", "huren", "zelf", "regelen"]),
  unitPrice: z.number().min(0).max(1_000_000),
  priority: z.enum(["essentieel", "aanbevolen", "optioneel"]),
  note: text(500).default(""),
  source: z.enum(["voorstel", "handmatig", "assistent"]),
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
    unit: z.enum(units),
    acquisition: z.enum(["kopen", "huren", "zelf", "regelen"]),
    unitPrice: z.number().min(0).max(1_000_000),
    actualCost: z.number().min(0).max(1_000_000).nullable(),
    priority: z.enum(["essentieel", "aanbevolen", "optioneel"]),
    note: text(500),
    checked: z.boolean(),
  })
  .partial();

export const taskCreateSchema = z.object({
  phase: z.enum(phases),
  title: text(200).min(2, "Omschrijf de taak"),
  description: text(1000).optional(),
  offsetDays: z.number().int().min(-365).max(60),
});

export const taskPatchSchema = z
  .object({
    done: z.boolean(),
    title: text(200).min(2),
    description: text(1000),
    offsetDays: z.number().int().min(-365).max(60),
    phase: z.enum(phases),
  })
  .partial();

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
