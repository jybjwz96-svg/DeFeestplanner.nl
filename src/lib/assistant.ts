import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type { Article, Category, LocationKind, PartyType, Priority, Unit } from "@/lib/types";
import { UNIT_LABELS } from "@/lib/types";
import { analyzeText } from "@/lib/planner/analyze";
import { STYLES } from "@/data/styles";
import { partyName, partyNameOptions } from "@/lib/partyNames";

export interface AssistantResult {
  mode: "ai" | "regels";
  name: string;
  guests: number | null;
  location: LocationKind | null;
  style: string;
  baseParty: string | null;
  themes: string[];
  articles: { slug: string; priority: Priority; reason: string }[];
  customItems: { name: string; category: string; qty: number; unit: Unit; reason: string }[];
  activities: string[];
  /** Feestontwerp (alleen in AI-modus): sfeer, kleuren, decoratie, verlichting, hapjes en drankjes. */
  design?: PartyDesign;
  notice?: string;
}

export interface PartyDesign {
  sfeer: string;
  kleuren: string[];
  decoratie: string[];
  verlichting: string[];
  hapjes: string[];
  drankjes: string[];
  tips: string[];
}

/**
 * AI staat standaard UIT. Aanzetten = in Netlify een sleutel invullen (GEMINI_API_KEY of ANTHROPIC_API_KEY)
 * en opnieuw deployen. Tijdelijk uitzetten zonder de sleutel te wissen: AI_ASSISTENT=uit.
 * Let op: voor bezoekers uit Europa mag alleen een BETAALDE Gemini-sleutel (voorwaarden Google).
 */
export function aiProvider(): "gemini" | "claude" | null {
  if ((process.env.AI_ASSISTENT ?? "").toLowerCase() === "uit") return null;
  return process.env.GEMINI_API_KEY ? "gemini" : process.env.ANTHROPIC_API_KEY ? "claude" : null;
}

/** Regel-gebaseerde assistent: werkt altijd, ook zonder API-sleutel. */
export function ruleBasedAssistant(description: string): AssistantResult {
  const a = analyzeText(description);
  return {
    mode: "regels",
    // Een leuke naam bij het thema; lukt dat niet, dan de naam uit de omschrijving, anders iets algemeens.
    name: partyNameOptions(description).length && a.themes.length + (/(cocktail|zomer|summer)/i.test(description) ? 1 : 0) > 0 ? partyName(description) : (a.suggestedName ?? partyName(description)),
    guests: a.guests,
    location: a.location,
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
  style: z.string().describe("Id van de best passende feeststijl, of een korte eigen omschrijving"),
  baseParty: z.string().nullable().describe("Slug van het best passende standaardfeest, of null"),
  articles: z
    .array(z.object({ slug: z.string(), priority: z.enum(["essentieel", "aanbevolen", "optioneel"]), reason: z.string() }))
    .describe("Artikelen uit de catalogus (alleen bestaande slugs)"),
  customItems: z
    .array(z.object({ name: z.string(), category: z.string(), qty: z.number(), unit: z.string(), reason: z.string() }))
    .describe("Benodigdheden die niet in de catalogus staan"),
  activities: z.array(z.string()).describe("3 tot 6 concrete activiteiten of programma-onderdelen"),
  design: z
    .object({
      sfeer: z.string().describe("Twee zinnen over de sfeer en feeststijl"),
      kleuren: z.array(z.string()).describe("3 tot 4 kleuren als hexcode, bijv. #F2C14E"),
      decoratie: z.array(z.string()).describe("4 tot 6 concrete decoratie-ideeën"),
      verlichting: z.array(z.string()).describe("2 tot 4 ideeën voor verlichting"),
      hapjes: z.array(z.string()).describe("4 tot 6 hapjes die bij het feest passen"),
      drankjes: z.array(z.string()).describe("3 tot 5 drankjes, ook alcoholvrij"),
      tips: z.array(z.string()).describe("2 tot 3 praktische tips"),
    })
    .describe("Feestontwerp"),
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
  const provider = aiProvider();
  if (!provider) return rules;

  const catalogText = catalog.articles.map((a) => `${a.slug} | ${a.name} | ${a.category}`).join("\n");
  const system = [
    "Je bent de feestassistent van DeFeestplanners.nl. Je helpt Nederlandstalige gebruikers die een feest organiseren maar niet precies weten wat ze nodig hebben.",
    "Lees de omschrijving en stel een praktische, complete lijst benodigdheden en activiteiten samen.",
    "Maak ook een feestontwerp (design): sfeer, kleurenpalet, decoratie, verlichting, hapjes, drankjes en tips die echt bij deze omschrijving passen.",
    "Kies artikelen uitsluitend uit de catalogus hieronder (gebruik exact de slug). Neem basiszaken mee zoals servetten, vuilniszakken en drinken.",
    "Zet iets alleen in customItems als het echt niet in de catalogus staat. Noem geen prijzen, winkels of merken.",
    `Feeststijlen (gebruik het id voor style als er één past): ${STYLES.map((st) => `${st.id} (${st.name})`).join(", ")}.`,
    `Gebruik voor customItems.category een van: ${catalog.categories.map((c) => c.slug).join(", ")}. Gebruik voor unit een van: ${Object.keys(UNIT_LABELS).join(", ")}.`,
    `Standaardfeesten (slug: naam): ${catalog.parties.map((p) => `${p.slug}: ${p.name}`).join("; ")}.`,
    "Antwoord in het Nederlands.",
    "",
    "CATALOGUS (slug | naam | categorie):",
    catalogText,
  ].join("\n");

  try {
    const out = provider === "gemini" ? await callGemini(system, description) : await callClaude(system, description);
    if (!out) {
      return { ...rules, notice: "De AI-assistent kon dit verzoek niet verwerken; dit voorstel komt van de ingebouwde assistent." };
    }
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
          reason: c.reason.slice(0, 300),
        })),
      activities: out.activities.slice(0, 8),
      design: cleanDesign(out.design),
    };
  } catch (e) {
    if (e instanceof Anthropic.APIError) console.error(`[assistent] Claude API-fout ${e.status}: ${e.message}`);
    else console.error(`[assistent] ${provider}:`, e instanceof Error ? e.message : e);
    return { ...rules, notice: "De AI-assistent is tijdelijk niet bereikbaar; dit voorstel komt van de ingebouwde assistent." };
  }
}

type AiOutput = z.infer<typeof AiSchema>;

/** AI-ontwerp opschonen: korte teksten, alleen geldige kleurcodes, geen lege lijsten. */
export function cleanDesign(d: Partial<PartyDesign> | undefined): PartyDesign | undefined {
  if (!d) return undefined;
  const list = (v: unknown, max: number) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !!x.trim()).map((x) => x.trim().slice(0, 140)).slice(0, max) : []);
  const out: PartyDesign = {
    sfeer: typeof d.sfeer === "string" ? d.sfeer.trim().slice(0, 400) : "",
    kleuren: list(d.kleuren, 5).filter((c) => /^#[0-9a-f]{6}$/i.test(c)),
    decoratie: list(d.decoratie, 6),
    verlichting: list(d.verlichting, 4),
    hapjes: list(d.hapjes, 6),
    drankjes: list(d.drankjes, 5),
    tips: list(d.tips, 3),
  };
  return out.sfeer || out.decoratie.length || out.hapjes.length ? out : undefined;
}

async function callClaude(system: string, description: string): Promise<AiOutput | null> {
  const client = new Anthropic();
  const response = await client.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 8000,
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    output_config: { effort: "low", format: zodOutputFormat(AiSchema) },
    messages: [{ role: "user", content: description }],
  });
  if (response.stop_reason === "refusal") return null;
  return response.parsed_output ?? null;
}

/** JSON-schema voor Gemini (OpenAPI-subset), gelijk aan AiSchema. */
const S = { str: { type: "STRING" }, num: { type: "NUMBER" } } as const;
const GEMINI_SCHEMA = {
  type: "OBJECT",
  properties: {
    name: S.str,
    guests: { type: "INTEGER", nullable: true },
    location: { type: "STRING", enum: ["binnen", "buiten", "beide"], nullable: true },
    style: S.str,
    baseParty: { type: "STRING", nullable: true },
    articles: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { slug: S.str, priority: { type: "STRING", enum: ["essentieel", "aanbevolen", "optioneel"] }, reason: S.str },
        required: ["slug", "priority", "reason"],
      },
    },
    customItems: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { name: S.str, category: S.str, qty: S.num, unit: S.str, reason: S.str },
        required: ["name", "category", "qty", "unit", "reason"],
      },
    },
    activities: { type: "ARRAY", items: S.str },
    design: {
      type: "OBJECT",
      properties: {
        sfeer: S.str,
        kleuren: { type: "ARRAY", items: S.str },
        decoratie: { type: "ARRAY", items: S.str },
        verlichting: { type: "ARRAY", items: S.str },
        hapjes: { type: "ARRAY", items: S.str },
        drankjes: { type: "ARRAY", items: S.str },
        tips: { type: "ARRAY", items: S.str },
      },
      required: ["sfeer", "kleuren", "decoratie", "verlichting", "hapjes", "drankjes", "tips"],
    },
  },
  required: ["name", "guests", "location", "style", "baseParty", "articles", "customItems", "activities", "design"],
};

/** Google Gemini via de REST-API (geen extra pakket nodig). Model instelbaar met GEMINI_MODEL (standaard gemini-flash-lite-latest). */
async function callGemini(system: string, description: string): Promise<AiOutput | null> {
  // Standaard het snelle lite-model (antwoord binnen seconden); het zwaardere model als terugval
  const primary = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
  const models = [...new Set([primary, "gemini-flash-latest"])];
  const send = (model: string) =>
    fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
      signal: AbortSignal.timeout(25_000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: description }] }],
        generationConfig: { responseMimeType: "application/json", responseSchema: GEMINI_SCHEMA, temperature: 0.4 },
      }),
    });
  // Per model: bij drukte (429/503) één keer opnieuw; bij time-out of aanhoudende drukte het lichtere model
  let res: Response | null = null;
  let lastError: unknown = null;
  for (const model of models) {
    try {
      res = await send(model);
      if (res.status === 429 || res.status === 503) {
        await new Promise((r) => setTimeout(r, 1500));
        res = await send(model);
      }
      if (res.status !== 429 && res.status !== 503) break;
    } catch (e) {
      lastError = e; // time-out of netwerkfout: volgende model proberen
      res = null;
    }
  }
  if (!res) throw lastError instanceof Error ? lastError : new Error("Gemini niet bereikbaar");
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Gemini API-fout ${res.status}: ${body.slice(0, 300)}`);
  }
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[] };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text) return null;
  // Altijd zelf valideren: alleen een antwoord dat aan het schema voldoet wordt gebruikt
  const parsed = AiSchema.safeParse(JSON.parse(text));
  return parsed.success ? parsed.data : null;
}
