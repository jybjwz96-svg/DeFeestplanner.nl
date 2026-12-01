import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type { Article, Category, LocationKind, PartyType, Priority, Unit } from "@/lib/types";
import { UNIT_LABELS } from "@/lib/types";
import { analyzeText } from "@/lib/planner/analyze";

export interface AssistantResult {
  mode: "ai" | "regels";
  name: string;
  guests: number | null;
  location: LocationKind | null;
  budget: number | null;
  style: string;
  baseParty: string | null;
  themes: string[];
  articles: { slug: string; priority: Priority; reason: string }[];
  customItems: { name: string; category: string; qty: number; unit: Unit; unitPrice: number; reason: string }[];
  activities: string[];
  notice?: string;
}

/** Regel-gebaseerde assistent: werkt altijd, ook zonder API-sleutel. */
export function ruleBasedAssistant(description: string): AssistantResult {
  const a = analyzeText(description);
  return {
    mode: "regels",
    name: a.suggestedName ?? "Mijn feest",
    guests: a.guests,
    location: a.location,
    budget: a.budget,
    style: a.style ?? a.themes[0]?.label ?? "",
    baseParty: a.baseParty,
    themes: a.themes.map((t) => t.label),
    articles: a.articles,
    customItems: [],
    activities: a.activities,
  };
}

const AiSchema = z.object({
  name: z.string().describe("Korte, feestelijke naam voor het feest"),
  guests: z.number().int().nullable().describe("Aantal gasten als dat genoemd wordt, anders null"),
  location: z.enum(["binnen", "buiten", "beide"]).nullable(),
  budget: z.number().nullable().describe("Budget in euro als dat genoemd wordt, anders null"),
  style: z.string().describe("Sfeer of thema in een paar woorden"),
  baseParty: z.string().nullable().describe("Slug van het best passende standaardfeest, of null"),
  articles: z
    .array(z.object({ slug: z.string(), priority: z.enum(["essentieel", "aanbevolen", "optioneel"]), reason: z.string() }))
    .describe("Artikelen uit de catalogus (alleen bestaande slugs)"),
  customItems: z
    .array(z.object({ name: z.string(), category: z.string(), qty: z.number(), unit: z.string(), unitPrice: z.number(), reason: z.string() }))
    .describe("Benodigdheden die niet in de catalogus staan, met een voorzichtige indicatieve prijs"),
  activities: z.array(z.string()).describe("3 tot 6 concrete activiteiten of programma-onderdelen"),
});

/**
 * AI-feestassistent via de Claude API. Valt automatisch terug op de regel-gebaseerde
 * assistent als er geen API-sleutel is ingesteld of als de aanroep mislukt.
 */
export async function runAssistant(
  description: string,
  catalog: { articles: Article[]; categories: Category[]; parties: PartyType[] },
): Promise<AssistantResult> {
  const rules = ruleBasedAssistant(description);
  if (!process.env.ANTHROPIC_API_KEY) return rules;

  const catalogText = catalog.articles.map((a) => `${a.slug} | ${a.name} | ${a.category}`).join("\n");
  const system = [
    "Je bent de feestassistent van DeFeestplanner.nl. Je helpt Nederlandstalige gebruikers die een feest organiseren maar niet precies weten wat ze nodig hebben.",
    "Lees de omschrijving en stel een praktische, complete lijst benodigdheden en activiteiten samen.",
    "Kies artikelen uitsluitend uit de catalogus hieronder (gebruik exact de slug). Neem basiszaken mee zoals servetten, vuilniszakken en drinken.",
    "Zet iets alleen in customItems als het echt niet in de catalogus staat. Geef daar een voorzichtige indicatieve richtprijs per eenheid in euro; verzin geen winkels of merken.",
    `Gebruik voor customItems.category een van: ${catalog.categories.map((c) => c.slug).join(", ")}. Gebruik voor unit een van: ${Object.keys(UNIT_LABELS).join(", ")}.`,
    `Standaardfeesten (slug: naam): ${catalog.parties.map((p) => `${p.slug}: ${p.name}`).join("; ")}.`,
    "Antwoord in het Nederlands.",
    "",
    "CATALOGUS (slug | naam | categorie):",
    catalogText,
  ].join("\n");

  try {
    const client = new Anthropic();
    const response = await client.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 8000,
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      output_config: { effort: "low", format: zodOutputFormat(AiSchema) },
      messages: [{ role: "user", content: description }],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return { ...rules, notice: "De AI-assistent kon dit verzoek niet verwerken; dit voorstel komt van de ingebouwde assistent." };
    }
    const out = response.parsed_output;
    const slugs = new Set(catalog.articles.map((a) => a.slug));
    const catSlugs = new Set(catalog.categories.map((c) => c.slug));
    const partySlugs = new Set(catalog.parties.map((p) => p.slug));
    const articles = out.articles.filter((a) => slugs.has(a.slug));
    // Basiszaken uit de regel-assistent aanvullen als de AI ze vergat
    for (const r of rules.articles) if (!articles.some((a) => a.slug === r.slug) && r.reason === "Basis voor elk feest") articles.push(r);
    return {
      mode: "ai",
      name: out.name || rules.name,
      guests: out.guests ?? rules.guests,
      location: out.location ?? rules.location,
      budget: out.budget ?? rules.budget,
      style: out.style || rules.style,
      baseParty: out.baseParty && partySlugs.has(out.baseParty) ? out.baseParty : rules.baseParty,
      themes: rules.themes,
      articles,
      customItems: out.customItems
        .filter((c) => c.name.trim())
        .slice(0, 20)
        .map((c) => ({
          name: c.name.slice(0, 160),
          category: catSlugs.has(c.category) ? c.category : "praktisch",
          qty: Math.max(1, Math.min(10000, Math.round(c.qty))),
          unit: (c.unit in UNIT_LABELS ? c.unit : "stuk") as Unit,
          unitPrice: Math.max(0, Math.min(100000, Math.round(c.unitPrice * 100) / 100)),
          reason: c.reason.slice(0, 300),
        })),
      activities: out.activities.slice(0, 8),
    };
  } catch (e) {
    if (e instanceof Anthropic.APIError) console.error(`[assistent] Claude API-fout ${e.status}: ${e.message}`);
    else console.error("[assistent]", e);
    return { ...rules, notice: "De AI-assistent is tijdelijk niet bereikbaar; dit voorstel komt van de ingebouwde assistent." };
  }
}
