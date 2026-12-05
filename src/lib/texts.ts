import Anthropic from "@anthropic-ai/sdk";

/**
 * Teksthulp: Sinterklaasgedicht, versje op een kaart, korte speech of bedankje.
 * Met een AI-sleutel (Gemini of Claude) schrijft de AI een tekst op maat;
 * zonder sleutel of bij een storing vullen we een kant-en-klaar sjabloon in.
 */

import type { TextKind, TextRequest, TextResult, TextTone } from "./textKinds";
export * from "./textKinds";

const TONE_TEXT: Record<TextTone, string> = {
  grappig: "grappig en luchtig, met een knipoog maar nooit gemeen",
  lief: "warm, lief en persoonlijk",
  netjes: "vriendelijk en netjes, geschikt voor collega's of kennissen",
};

const KIND_TEXT: Record<TextKind, string> = {
  sinterklaasgedicht:
    "Schrijf een Sinterklaasgedicht van 12 tot 20 regels in gepaard rijm (aa bb cc), zoals in Nederland gebruikelijk. Schrijf vanuit Sinterklaas (ik/Sint en Piet). Plaag de ontvanger een beetje over de genoemde details, verwijs aan het eind naar het cadeau als dat genoemd is, en sluit af met 'Sint en Piet'.",
  kaartversje: "Schrijf een kort versje van 4 tot 6 regels voor op een felicitatiekaart. Het mag rijmen. Geen aanhef en geen afsluiting met naam.",
  speech: "Schrijf een korte speech van ongeveer 150 tot 220 woorden die iemand hardop kan voorlezen. Begin met een opening die de aandacht pakt, gebruik de details, en eindig met een toost.",
  bedankje: "Schrijf een kort bedankberichtje van 2 tot 4 zinnen, geschikt voor een kaartje of WhatsApp.",
};

export function buildPrompt(req: TextRequest): { system: string; user: string } {
  const system = [
    "Je bent de teksthulp van DeFeestplanners.nl en schrijft Nederlandse feestteksten.",
    KIND_TEXT[req.kind],
    `Toon: ${TONE_TEXT[req.tone]}.`,
    "Gebruik eenvoudige, natuurlijke Nederlandse taal. Verzin geen privégegevens die niet genoemd zijn. Geen kwetsende, seksuele of discriminerende grappen.",
    "Geef alleen de tekst zelf terug, zonder titel, uitleg of aanhalingstekens.",
  ].join("\n");
  const user = [
    `Voor wie: ${req.forWhom || "iemand"}`,
    req.details && `Details: ${req.details}`,
    req.kind === "sinterklaasgedicht" && req.gift && `Cadeau of surprise: ${req.gift}`,
  ]
    .filter(Boolean)
    .join("\n");
  return { system, user };
}

/* ---------- Sjablonen (werken altijd, ook zonder AI) ---------- */

const pick = <T,>(list: T[], seed: string) => {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return list[h % list.length];
};

export function templateText(req: TextRequest): string {
  const name = req.forWhom.trim() || "jij";
  const seed = `${req.kind}${name}${req.details}${req.tone}`;
  const detail = req.details.trim().replace(/[.!]+$/, "");
  const gift = (req.gift ?? "").trim();
  switch (req.kind) {
    case "sinterklaasgedicht": {
      const lines = [
        `Sint zat eens te peinzen, met Piet aan de thee:`,
        `wat geven we ${name} dit jaar toch mee?`,
        `Want ${name} is iemand, dat weet heel het land,`,
        `die altijd wat doet, met hoofd en met hand.`,
      ];
      if (detail) lines.push(`In het grote boek staat over ${name} nog wat:`, `${detail}! Ja, Sint weet heus alles, wist je dat?`);
      lines.push(
        `Dus Piet ging op pad, van zolder tot kelder,`,
        `in winkel na winkel, de keuze werd helder.`,
        gift ? `Het werd ${gift}, wat zeg je daarvan?` : `Wat Piet heeft gevonden, dat zie je zo wel:`,
        gift ? `Pak maar snel uit, zo snel als je kan!` : `pak maar snel uit, en doe het maar snel!`,
        ``,
        `Sint en Piet`,
      );
      return lines.join("\n");
    }
    case "kaartversje":
      return req.tone === "grappig"
        ? pick(
            [
              `Weer een jaartje ouder, ${name},\nmaar nog geen grijze haar te zien.\nNou ja, misschien een paar, heel klein:\nvandaag mag alles feestelijk zijn!`,
              `Taart, ballonnen, slingers aan de muur,\n${name} is jarig, dat wordt een feest van uur tot uur.\nGeniet ervan, maak er wat van,\nen eet die taart zo snel je kan!`,
            ],
            seed,
          )
        : pick(
            [
              `Lieve ${name},\neen dag vol zon, een dag vol lach,\nwe wensen je een prachtige dag.\nGeniet van alles wat je fijn vindt,\nen van iedereen die van je houdt.`,
              `Voor ${name}, met een warme groet:\nwe hopen dat dit jaar je alles geeft wat je verdient,\nveel liefde, gezondheid en plezier,\nmet iedereen om je heen, daar en hier.`,
            ],
            seed,
          );
    case "speech":
      return [
        `Lieve allemaal, mag ik heel even jullie aandacht?`,
        `We zijn hier vandaag voor ${name}. En als ik aan ${name} denk, dan denk ik aan iemand die altijd klaarstaat, die je aan het lachen maakt en bij wie je je meteen thuis voelt.`,
        detail && `Iedereen die ${name} kent, weet: ${detail}. En eerlijk is eerlijk, dat maakt ${name} precies tot wie ${name} is.`,
        `Vandaag staan we even stil bij alles wat we samen hebben meegemaakt, en bij alles wat er nog gaat komen. Dank je wel dat je bent wie je bent.`,
        `Ik wil iedereen vragen om het glas te heffen. Op ${name}! Proost!`,
      ]
        .filter(Boolean)
        .join("\n\n");
    case "bedankje":
      return req.tone === "netjes"
        ? `Beste ${name}, hartelijk dank${detail ? ` voor ${detail}` : ""}. Ik heb het erg gewaardeerd. Met vriendelijke groet.`
        : `Lieve ${name}, wat ontzettend lief${detail ? ` van je: ${detail}` : " van je"}! Dank je wel, ik ben er echt blij mee. Dikke knuffel!`;
  }
}

/* ---------- AI ---------- */

export async function writeText(req: TextRequest): Promise<TextResult> {
  const fallback = (notice?: string): TextResult => ({ mode: "sjabloon", text: templateText(req), notice });
  const provider = process.env.GEMINI_API_KEY ? "gemini" : process.env.ANTHROPIC_API_KEY ? "claude" : null;
  if (!provider) return fallback();
  const { system, user } = buildPrompt(req);
  try {
    const text = provider === "gemini" ? await geminiText(system, user) : await claudeText(system, user);
    const clean = text.trim().replace(/^["“]|["”]$/g, "").trim();
    if (!clean) return fallback("De teksthulp kon nu geen tekst schrijven; hier is een standaardtekst.");
    return { mode: "ai", text: clean.slice(0, 4000) };
  } catch (e) {
    console.error(`[teksten] ${provider}:`, e instanceof Error ? e.message : e);
    return fallback("De teksthulp is even niet bereikbaar; hier is een standaardtekst die je zelf kunt aanpassen.");
  }
}

async function claudeText(system: string, user: string): Promise<string> {
  const client = new Anthropic();
  const res = await client.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 1500,
    system,
    messages: [{ role: "user", content: user }],
  });
  if (res.stop_reason === "refusal") return "";
  return res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
}

async function geminiText(system: string, user: string): Promise<string> {
  const primary = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
  let lastError: unknown = null;
  for (const model of [...new Set([primary, "gemini-flash-latest"])]) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
        signal: AbortSignal.timeout(25_000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { temperature: 0.9 },
        }),
      });
      if (res.status === 429 || res.status === 503) {
        lastError = new Error(`Gemini druk (${res.status})`);
        continue;
      }
      if (!res.ok) throw new Error(`Gemini API-fout ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);
      const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      return data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Gemini niet bereikbaar");
}
