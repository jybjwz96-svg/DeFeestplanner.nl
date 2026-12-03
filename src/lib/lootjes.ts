/**
 * Lootjes trekken zonder account en zonder database.
 * De trekking gebeurt in de browser van de organisator. Elke deelnemer krijgt een
 * eigen link waarin (versluierd, in het #-deel van de link) staat wie hij heeft getrokken.
 * Het #-deel wordt nooit naar de server gestuurd.
 */

export interface LotEvent {
  /** Naam van de gelegenheid, bijv. "Sinterklaas 2026". */
  title: string;
  /** Afgesproken bedrag, bijv. "20 euro" (vrije tekst). */
  budget: string;
  /** Datum als JJJJ-MM-DD (optioneel). */
  date: string;
}

export interface Ticket extends LotEvent {
  giver: string;
  receiver: string;
}

/** Namen opschonen: spaties weg, lege regels weg, dubbele namen (hoofdletterongevoelig) weg. */
export function cleanNames(raw: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const n of raw) {
    const name = n.trim().replace(/\s+/g, " ").slice(0, 40);
    const key = name.toLowerCase();
    if (name && !seen.has(key)) {
      seen.add(key);
      out.push(name);
    }
  }
  return out;
}

/** Controleert of trekken kan; geeft een Nederlandse foutmelding of null. */
export function validateDraw(names: string[], exclusions: [string, string][] = []): string | null {
  if (names.length < 3) return "Vul minstens 3 namen in.";
  if (names.length > 60) return "Maximaal 60 namen.";
  if (!drawLots(names, exclusions, Math.random, 2000)) return "Met deze uitzonderingen lukt het niet om iedereen een lootje te geven. Haal er een uitzondering af.";
  return null;
}

/**
 * Trekt lootjes: iedereen geeft precies één cadeau en krijgt er één, niemand trekt zichzelf
 * en paren in `exclusions` (bijv. partners) trekken elkaar niet. Geeft null als het niet lukt.
 */
export function drawLots(names: string[], exclusions: [string, string][] = [], rng: () => number = Math.random, attempts = 5000): Map<string, string> | null {
  if (names.length < 2) return null;
  const blocked = new Set(exclusions.flatMap(([a, b]) => [`${a.toLowerCase()}|${b.toLowerCase()}`, `${b.toLowerCase()}|${a.toLowerCase()}`]));
  for (let t = 0; t < attempts; t++) {
    // Willekeurige volgorde; iedereen geeft aan de volgende in de kring. Zo ontstaat nooit een "zichzelf".
    const order = [...names];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const map = new Map<string, string>();
    let ok = true;
    for (let i = 0; i < order.length; i++) {
      const giver = order[i];
      const receiver = order[(i + 1) % order.length];
      if (blocked.has(`${giver.toLowerCase()}|${receiver.toLowerCase()}`)) {
        ok = false;
        break;
      }
      map.set(giver, receiver);
    }
    if (ok) return map;
  }
  return null;
}

/* ---------- Link maken en lezen ---------- */

const KEY = "DeFeestplanner-lootjes";

function xor(bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) out[i] = bytes[i] ^ KEY.charCodeAt(i % KEY.length);
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Versluiert een lootje tot een korte code voor in de link (niet leesbaar met één blik). */
export function encodeTicket(t: Ticket): string {
  const json = JSON.stringify([t.giver, t.receiver, t.title, t.budget, t.date]);
  return toBase64Url(xor(new TextEncoder().encode(json)));
}

export function decodeTicket(code: string): Ticket | null {
  try {
    const json = new TextDecoder().decode(xor(fromBase64Url(code.trim())));
    const arr = JSON.parse(json) as unknown;
    if (!Array.isArray(arr) || arr.length < 2 || !arr.every((x) => typeof x === "string")) return null;
    const [giver, receiver, title = "", budget = "", date = ""] = arr as string[];
    if (!giver || !receiver) return null;
    return { giver, receiver, title, budget, date };
  } catch {
    return null;
  }
}

/** WhatsApp-tekst voor één deelnemer. */
export function ticketMessage(t: Ticket, url: string): string {
  return [`Hoi ${t.giver}! 🎁 De lootjes voor ${t.title || "ons feest"} zijn getrokken.`, `Bekijk hier wie jij hebt (alleen jij ziet het):`, url].join("\n");
}
