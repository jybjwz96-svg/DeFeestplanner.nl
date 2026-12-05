import "server-only";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PARTY_TYPES } from "@/data/partyTypes";
import { formatDate } from "@/lib/planner/tasks";
import type { Plan } from "@/lib/types";

/** Voorbeeldplaatjes (Open Graph) voor links die in WhatsApp en sociale media worden gedeeld. */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const C = {
  bg: "#fcfaf6",
  sand: "#f6f0e7",
  line: "#ece2d3",
  ink: "#2b2420",
  soft: "#5f544b",
  muted: "#8a7d72",
  accent: "#c2643c",
  accentSoft: "#f6e1d4",
  cream: "#FCE3B6",
};

const fontDir = join(process.cwd(), "assets/fonts");
let fontsPromise: Promise<NonNullable<ConstructorParameters<typeof ImageResponse>[1]>["fonts"]> | null = null;
function loadFonts() {
  fontsPromise ??= Promise.all([
    readFile(join(fontDir, "Fraunces-SemiBold.ttf")),
    readFile(join(fontDir, "Inter-Regular.ttf")),
    readFile(join(fontDir, "Inter-SemiBold.ttf")),
  ])
    .then(([fraunces, inter, interBold]) => [
      { name: "Fraunces", data: fraunces, weight: 600 as const, style: "normal" as const },
      { name: "Inter", data: inter, weight: 400 as const, style: "normal" as const },
      { name: "Inter", data: interBold, weight: 600 as const, style: "normal" as const },
    ])
    .catch(() => {
      // Lettertypen niet gevonden: dan het standaardlettertype van next/og gebruiken.
      fontsPromise = null;
      return undefined;
    });
  return fontsPromise;
}

export interface ShareCard {
  /** Klein label boven de titel, bijv. "Je bent uitgenodigd om mee te helpen". */
  eyebrow: string;
  title: string;
  /** Losse gegevens onder de titel, bijv. datum en aantal gasten. */
  facts: string[];
  /** Tekst op de knop rechtsonder. */
  cta: string;
}

/** Tekst voor de kaart van een gedeelde planning (meekijken of meehelpen). */
export function planShareCard(plan: Plan, access: "kijker" | "helper"): ShareCard {
  const type = PARTY_TYPES.find((t) => t.slug === plan.partyType)?.name;
  const facts: string[] = [];
  if (plan.date) facts.push(formatDate(plan.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
  if (plan.guests > 0) facts.push(`${plan.guests} ${plan.guests === 1 ? "gast" : "gasten"}`);
  if (type && type !== plan.name) facts.push(type);
  return {
    eyebrow: access === "helper" ? "Je bent gevraagd om mee te helpen" : "Kijk mee met de feestplanning",
    title: plan.name || "Feestplanning",
    facts,
    cta: access === "helper" ? "Open en help mee" : "Bekijk de planning",
  };
}

/** Beschrijving (og:description) voor een gedeelde planning. */
export function planShareDescription(plan: Plan, access: "kijker" | "helper"): string {
  const card = planShareCard(plan, access);
  const facts = card.facts.length ? `${card.facts.join(" · ")}. ` : "";
  return access === "helper"
    ? `${facts}Je bent gevraagd om mee te helpen: vink boodschappen af en zet taken op je naam.`
    : `${facts}Bekijk de checklist, boodschappen en takenlijst van dit feest.`;
}

function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="16" fill={C.accent} />
      <path d="M7 12c3 3.2 6 4.6 9 4.6s6-1.4 9-4.6" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="10" cy="15.2" r="1.7" fill={C.cream} />
      <circle cx="16" cy="16.8" r="1.7" fill="#fff" />
      <circle cx="22" cy="15.2" r="1.7" fill={C.cream} />
      <path d="M11 22.5h10" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

/** Slingers met vlaggetjes bovenaan de kaart. */
function Bunting() {
  const flags = [C.accent, C.cream, "#6f8560", C.accentSoft, "#c99a45", C.accent, C.cream, "#6f8560", C.accentSoft, "#c99a45", C.accent, C.cream];
  return (
    <svg width="1200" height="120" viewBox="0 0 1200 120" style={{ position: "absolute", top: 0, left: 0 }}>
      <path d="M-20 18 Q600 96 1220 18" stroke={C.muted} strokeWidth="2" fill="none" opacity=".5" />
      {flags.map((fill, i) => {
        const x = 40 + i * 100;
        const t = (x + 20) / 1240;
        const y = 18 + 2 * (1 - t) * t * 78; // punt op de boog van de slinger
        return <path key={i} d={`M${x - 22} ${y} L${x + 22} ${y} L${x} ${y + 46} Z`} fill={fill} />;
      })}
    </svg>
  );
}

function titleSize(title: string) {
  if (title.length <= 18) return 96;
  if (title.length <= 30) return 80;
  if (title.length <= 48) return 64;
  return 52;
}

export async function renderShareImage(card: ShareCard) {
  const title = card.title.length > 80 ? `${card.title.slice(0, 77).trimEnd()}…` : card.title;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: C.bg, fontFamily: "Inter", color: C.ink }}>
        <div style={{ position: "absolute", right: -160, bottom: -200, width: 560, height: 560, borderRadius: 9999, background: C.accentSoft, display: "flex" }} />
        <Bunting />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "130px 80px 64px", width: "100%" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 30, fontWeight: 600, color: C.accent, letterSpacing: 0.5 }}>{card.eyebrow}</div>
            <div style={{ display: "flex", marginTop: 18, fontFamily: "Fraunces", fontWeight: 600, fontSize: titleSize(title), lineHeight: 1.05, letterSpacing: -1.5, maxWidth: 1000 }}>
              {title}
            </div>
            {card.facts.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", marginTop: 30, gap: 14 }}>
                {card.facts.map((f) => (
                  <div key={f} style={{ display: "flex", fontSize: 28, color: C.soft, background: "#fff", border: `2px solid ${C.line}`, borderRadius: 9999, padding: "8px 22px" }}>
                    {f}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <Mark size={56} />
              <div style={{ display: "flex", fontFamily: "Fraunces", fontWeight: 600, fontSize: 36 }}>
                DeFeestplanners<span style={{ color: C.accent }}>.nl</span>
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 28, fontWeight: 600, color: "#fff", background: C.accent, borderRadius: 9999, padding: "16px 34px" }}>{card.cta} →</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await loadFonts() },
  );
}
