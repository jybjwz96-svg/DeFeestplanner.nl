import { SITE_NAME, formatDateNl, formatTimeNl, wrapText, type InvitationData, type InvitationDesign } from "@/lib/invitation";

export type { InvitationDesign };

/** Afmetingen van de kaart in pixels (staand 4:5, past goed in WhatsApp en Instagram). */
export const CARD_W = 1080;
export const CARD_H = 1350;

export interface CardFonts {
  display: string;
  sans: string;
}

/** Leest de lettertypen van de site (via next/font gezet als CSS-variabelen). */
export function siteFonts(): CardFonts {
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--font-fraunces").trim() || "Georgia, serif";
  const sans = css.getPropertyValue("--font-inter").trim() || "system-ui, sans-serif";
  return { display: `${display}, Georgia, serif`, sans: `${sans}, system-ui, sans-serif` };
}

/** Vaste "willekeurige" reeks, zodat de confetti bij elke tekening op dezelfde plek staat. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export const DESIGNS: { id: InvitationDesign; name: string; hint: string; luxe?: boolean }[] = [
  { id: "feest", name: "Feestelijk", hint: "Vlaggetjes en confetti" },
  { id: "goud", name: "Luxe goud", hint: "Zwart met gouden lijst", luxe: true },
  { id: "foto", name: "Met foto", hint: "Sfeerfoto of je eigen foto" },
  { id: "bloemen", name: "Bloemen", hint: "Takjes en blaadjes", luxe: true },
  { id: "ballonnen", name: "Ballonnen", hint: "Vrolijke ballonnen" },
  { id: "sterren", name: "Feestavond", hint: "Donker met sterren", luxe: true },
  { id: "chic", name: "Chique", hint: "Rustig met sierlijst" },
];

type Palette = [string, string, string, string];

/** Ontwerpen met een eigen, vaste kleurstelling (los van de gekozen sfeer). */
const FIXED_PALETTES: Partial<Record<InvitationDesign, Palette>> = {
  goud: ["#141217", "#2E2820", "#D4AF37", "#F6ECD6"],
  sterren: ["#151B38", "#2B356A", "#F2C14E", "#F4F1EA"],
};

/** Kleuren zoals ze op de kaart komen (sommige ontwerpen hebben vaste kleuren). */
export function cardPalette(design: InvitationDesign, palette: Palette): Palette {
  return FIXED_PALETTES[design] ?? palette;
}

const FOOTER_H = 150;

/**
 * Tekent de uitnodiging op een canvas van CARD_W × CARD_H.
 * palette: [achtergrond, licht accent, hoofdaccent, donker] uit de gekozen feeststijl.
 * photo: geladen sfeerfoto voor het ontwerp "Met foto" (zonder foto tekenen we een kleurvlak).
 */
export function drawInvitation(
  ctx: CanvasRenderingContext2D,
  data: InvitationData,
  palette: [string, string, string, string],
  fonts: CardFonts,
  photo: HTMLImageElement | null = null,
) {
  const design: InvitationDesign = data.design ?? "feest";
  palette = cardPalette(design, palette);
  const [bg] = palette;

  ctx.save();
  ctx.clearRect(0, 0, CARD_W, CARD_H);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  if (design === "foto") {
    const photoH = 560;
    drawPhotoHeader(ctx, palette, photo, photoH);
    drawText(ctx, data, palette, fonts, photoH + 20, CARD_H - FOOTER_H - 40, CARD_W - 200);
  } else if (design === "chic") {
    drawChicFrame(ctx, palette);
    drawText(ctx, data, palette, fonts, 170, CARD_H - FOOTER_H - 90, CARD_W - 300);
  } else if (design === "goud") {
    const gold = goldGradient(ctx, 0, CARD_H);
    drawGoldFrame(ctx, gold);
    drawText(ctx, data, palette, fonts, 190, CARD_H - FOOTER_H - 110, CARD_W - 320, gold);
  } else if (design === "bloemen") {
    drawBotanical(ctx, palette);
    drawText(ctx, data, palette, fonts, 260, CARD_H - FOOTER_H - 170, CARD_W - 300);
  } else if (design === "ballonnen") {
    drawBalloons(ctx, palette);
    drawText(ctx, data, palette, fonts, 330, CARD_H - FOOTER_H - 50, CARD_W - 240);
  } else if (design === "sterren") {
    drawStarryNight(ctx, palette);
    drawText(ctx, data, palette, fonts, 170, CARD_H - FOOTER_H - 60, CARD_W - 240);
  } else {
    drawFestive(ctx, palette);
    drawText(ctx, data, palette, fonts, 210, CARD_H - FOOTER_H - 60, CARD_W - 260);
  }

  drawFooter(ctx, palette, fonts, data.kind === "bedankt" ? "Kaartje" : "Uitnodiging", design === "goud" || design === "sterren" ? "#0B0A0D" : undefined);
  ctx.restore();
}

/** Ontwerp "Feestelijk": confetti aan de zijkanten, vlaggenlijn en kader. */
function drawFestive(ctx: CanvasRenderingContext2D, palette: [string, string, string, string]) {
  const [, soft, accent, dark] = palette;
  const W = CARD_W;
  const H = CARD_H;
  const cx = W / 2;

  const rnd = seeded(7);
  const colors = [soft, accent, dark];
  for (let i = 0; i < 110; i++) {
    const x = rnd() * W;
    const y = 150 + rnd() * (H - FOOTER_H - 190);
    // Laat het midden (waar de tekst staat) grotendeels vrij.
    if (x > 150 && x < W - 150) continue;
    ctx.globalAlpha = 0.35 + rnd() * 0.4;
    ctx.fillStyle = colors[i % colors.length];
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.arc(x, y, 5 + rnd() * 9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rnd() * Math.PI);
      ctx.fillRect(-11, -4, 22, 8);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;

  // Vlaggenlijn bovenaan
  ctx.strokeStyle = dark;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.quadraticCurveTo(cx, 150, W, 30);
  ctx.stroke();
  ctx.globalAlpha = 1;
  const flags = 13;
  for (let i = 0; i < flags; i++) {
    const t = (i + 0.5) / flags;
    const x = t * W;
    const y = 30 + 120 * 2 * t * (1 - t); // punt op de boog (kwadratische Bézier)
    ctx.fillStyle = [accent, soft, dark][i % 3];
    ctx.globalAlpha = i % 3 === 2 ? 0.8 : 1;
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 2);
    ctx.lineTo(x + 26, y - 2);
    ctx.lineTo(x, y + 52);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Kader
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.5;
  ctx.strokeRect(60, 210, W - 120, H - FOOTER_H - 270);
  ctx.globalAlpha = 1;
}

/** Ontwerp "Met foto": foto bovenaan die zacht overloopt in de achtergrond. */
function drawPhotoHeader(ctx: CanvasRenderingContext2D, palette: [string, string, string, string], photo: HTMLImageElement | null, h: number) {
  const [bg, soft, accent] = palette;
  const W = CARD_W;
  if (photo && photo.naturalWidth > 0) {
    // "cover": vul het vlak en snijd het teveel weg
    const scale = Math.max(W / photo.naturalWidth, h / photo.naturalHeight);
    const sw = W / scale;
    const sh = h / scale;
    const sx = (photo.naturalWidth - sw) / 2;
    const sy = (photo.naturalHeight - sh) / 2;
    ctx.drawImage(photo, sx, sy, sw, sh, 0, 0, W, h);
  } else {
    const g = ctx.createLinearGradient(0, 0, W, h);
    g.addColorStop(0, soft);
    g.addColorStop(1, accent);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, h);
    const rnd = seeded(11);
    for (let i = 0; i < 40; i++) {
      ctx.globalAlpha = 0.25 + rnd() * 0.35;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(rnd() * W, rnd() * h, 6 + rnd() * 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // zachte overgang naar de achtergrond
  const fade = ctx.createLinearGradient(0, h - 160, 0, h);
  fade.addColorStop(0, hexAlpha(bg, 0));
  fade.addColorStop(1, hexAlpha(bg, 1));
  ctx.fillStyle = fade;
  ctx.fillRect(0, h - 160, W, 160);
}

/** Ontwerp "Chique": dubbele sierlijst met hoekjes, geen confetti. */
function drawChicFrame(ctx: CanvasRenderingContext2D, palette: [string, string, string, string]) {
  const [, soft, accent, dark] = palette;
  const W = CARD_W;
  const bottom = CARD_H - FOOTER_H - 50;
  ctx.fillStyle = soft;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(50, 50, W - 100, bottom - 50);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(70, 70, W - 140, bottom - 90);
  ctx.strokeStyle = dark;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(88, 88, W - 176, bottom - 126);
  ctx.globalAlpha = 1;
  // hoekjes
  ctx.fillStyle = accent;
  for (const [x, y] of [
    [70, 70],
    [W - 70, 70],
    [70, bottom - 20],
    [W - 70, bottom - 20],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-14, -14, 28, 28);
    ctx.restore();
  }
}

/** De tekst (opening, titel, datum, plaats, extra regel, namens), verticaal gecentreerd tussen top en bottom. */
function drawText(
  ctx: CanvasRenderingContext2D,
  data: InvitationData,
  palette: [string, string, string, string],
  fonts: CardFonts,
  top: number,
  bottom: number,
  maxText: number,
  titleFill?: string | CanvasGradient,
) {
  const [, , accent, dark] = palette;
  const cx = CARD_W / 2;
  const title = data.title.trim() || "Feest!";
  let titleSize = 132;
  let titleLines: string[] = [];
  for (; titleSize >= 64; titleSize -= 6) {
    ctx.font = `600 ${titleSize}px ${fonts.display}`;
    titleLines = wrapText(title, maxText, (s) => ctx.measureText(s).width, 3);
    if (titleLines.length <= 2 || titleSize <= 84) break;
  }
  const titleLH = titleSize * 1.08;

  ctx.font = `500 40px ${fonts.sans}`;
  // Datum en tijd elk op een eigen regel, zodat ze niet halverwege afbreken.
  const whenLines = [formatDateNl(data.date), formatTimeNl(data.time, data.endTime)].filter(Boolean);
  const placeLines = data.location.trim() ? wrapText(data.location, maxText, (s) => ctx.measureText(s).width, 2) : [];
  ctx.font = `italic 400 40px ${fonts.display}`;
  const noteLines = data.note.trim() ? wrapText(data.note, maxText, (s) => ctx.measureText(s).width, data.kind === "bedankt" ? 4 : 3) : [];

  const intro = data.intro.trim();
  const host = data.host.trim();
  const sticker = data.sticker?.trim() ?? "";
  const dresscode = data.dresscode?.trim() ?? "";
  ctx.font = `500 34px ${fonts.sans}`;
  const programLines = data.program?.trim() ? wrapText(data.program, maxText, (s) => ctx.measureText(s).width, 2) : [];
  const blocks =
    (sticker ? 120 : 0) +
    (programLines.length ? 20 + programLines.length * 46 : 0) +
    (dresscode ? 70 : 0) +
    (intro ? 80 : 0) +
    titleLines.length * titleLH +
    70 + // scheidingslijn
    whenLines.length * 54 +
    (placeLines.length ? 14 + placeLines.length * 54 : 0) +
    (noteLines.length ? 46 + noteLines.length * 52 : 0) +
    (host ? 90 : 0);
  let y = top + Math.max(20, (bottom - top - blocks) / 2);

  if (sticker) {
    ctx.font = `92px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.fillText(sticker, cx, y + 92);
    y += 120;
  }

  if (intro) {
    ctx.fillStyle = accent;
    ctx.font = `600 32px ${fonts.sans}`;
    drawSpaced(ctx, intro.toUpperCase(), cx, y + 30, 5);
    y += 80;
  }

  ctx.fillStyle = titleFill ?? dark;
  ctx.font = `600 ${titleSize}px ${fonts.display}`;
  for (const line of titleLines) {
    y += titleLH * 0.82;
    ctx.fillText(line, cx, y);
    y += titleLH * 0.18;
  }

  // Scheidingslijn met rondje in het midden
  y += 30;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 140, y);
  ctx.lineTo(cx - 22, y);
  ctx.moveTo(cx + 22, y);
  ctx.lineTo(cx + 140, y);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(cx, y, 8, 0, Math.PI * 2);
  ctx.fill();
  y += 40;

  ctx.fillStyle = dark;
  ctx.font = `500 40px ${fonts.sans}`;
  for (const line of whenLines) {
    y += 42;
    ctx.fillText(line, cx, y);
    y += 12;
  }
  if (placeLines.length) {
    y += 14;
    ctx.globalAlpha = 0.85;
    for (const line of placeLines) {
      y += 42;
      ctx.fillText(line, cx, y);
      y += 12;
    }
    ctx.globalAlpha = 1;
  }
  if (programLines.length) {
    y += 20;
    ctx.fillStyle = dark;
    ctx.globalAlpha = 0.85;
    ctx.font = `500 34px ${fonts.sans}`;
    for (const line of programLines) {
      y += 36;
      ctx.fillText(line, cx, y);
      y += 10;
    }
    ctx.globalAlpha = 1;
  }
  if (dresscode) {
    y += 58;
    ctx.fillStyle = accent;
    ctx.font = `600 28px ${fonts.sans}`;
    drawSpaced(ctx, `DRESSCODE · ${dresscode.toUpperCase()}`, cx, y, 4);
    y += 12;
  }
  if (noteLines.length) {
    y += 46;
    ctx.fillStyle = accent;
    ctx.font = `italic 400 40px ${fonts.display}`;
    for (const line of noteLines) {
      y += 40;
      ctx.fillText(line, cx, y);
      y += 12;
    }
  }
  if (host) {
    y += 90;
    ctx.fillStyle = dark;
    ctx.globalAlpha = 0.75;
    ctx.font = `500 34px ${fonts.sans}`;
    ctx.fillText(`— ${host} —`, cx, y - 30);
    ctx.globalAlpha = 1;
  }
}

/** Voettekst met verwijzing naar DeFeestplanner. */
function drawFooter(ctx: CanvasRenderingContext2D, palette: [string, string, string, string], fonts: CardFonts, what = "Uitnodiging", fill?: string) {
  const [, , accent, dark] = palette;
  const W = CARD_W;
  const H = CARD_H;
  const cx = W / 2;
  ctx.fillStyle = fill ?? dark;
  ctx.fillRect(0, H - FOOTER_H, W, FOOTER_H);
  const fy = H - FOOTER_H / 2;
  ctx.font = `600 38px ${fonts.display}`;
  const brand = SITE_NAME;
  const brandW = ctx.measureText(brand).width;
  const logoR = 26;
  const gap = 18;
  const startX = cx - (logoR * 2 + gap + brandW) / 2;
  drawLogo(ctx, startX + logoR, fy - 14, logoR, accent);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(brand, startX + logoR * 2 + gap, fy - 2);
  ctx.textAlign = "center";
  ctx.font = `400 26px ${fonts.sans}`;
  ctx.globalAlpha = 0.8;
  ctx.fillText(`${what} gemaakt met DeFeestplanners.nl · plan ook jouw feest`, cx, fy + 46);
  ctx.globalAlpha = 1;
}

/** "#RRGGBB" + doorzichtigheid → "rgba(...)" (voor verlopen). */
function hexAlpha(hex: string, a: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return `rgba(255,255,255,${a})`;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function drawSpaced(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, spacing: number) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  const align = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i] + spacing;
  });
  ctx.textAlign = align;
}

/** Het logo van de site (zelfde vorm als src/components/Logo.tsx). */
function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const s = r / 16;
  ctx.save();
  ctx.translate(x - r, y - r);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(16, 16, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(7, 12);
  ctx.bezierCurveTo(10, 15.2, 13, 16.6, 16, 16.6);
  ctx.bezierCurveTo(19, 16.6, 22, 15.2, 25, 12);
  ctx.stroke();
  for (const [cxx, cyy, fill] of [
    [10, 15.2, "#FCE3B6"],
    [16, 16.8, "#fff"],
    [22, 15.2, "#FCE3B6"],
  ] as const) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(cxx, cyy, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(11, 22.5);
  ctx.lineTo(21, 22.5);
  ctx.stroke();
  ctx.restore();
}

/* ---------------- Luxe ontwerpen ---------------- */

function goldGradient(ctx: CanvasRenderingContext2D, y0: number, y1: number): CanvasGradient {
  const g = ctx.createLinearGradient(0, y0, CARD_W, y1);
  g.addColorStop(0, "#B8862B");
  g.addColorStop(0.3, "#F3DFA2");
  g.addColorStop(0.55, "#D4AF37");
  g.addColorStop(0.8, "#F7E7B4");
  g.addColorStop(1, "#A97A22");
  return g;
}

/** "Luxe goud": dubbele gouden lijst met art-deco-hoeken en een zacht licht in het midden. */
function drawGoldFrame(ctx: CanvasRenderingContext2D, gold: CanvasGradient) {
  const W = CARD_W;
  const bottom = CARD_H - FOOTER_H - 50;
  const glow = ctx.createRadialGradient(W / 2, bottom / 2, 50, W / 2, bottom / 2, 700);
  glow.addColorStop(0, "rgba(212,175,55,0.16)");
  glow.addColorStop(1, "rgba(212,175,55,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, CARD_H);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 5;
  ctx.strokeRect(60, 60, W - 120, bottom - 60);
  ctx.lineWidth = 2;
  ctx.strokeRect(84, 84, W - 168, bottom - 108);
  // art-deco waaiers in de hoeken
  const corners: [number, number, number][] = [
    [84, 84, 0],
    [W - 84, 84, Math.PI / 2],
    [W - 84, bottom - 24, Math.PI],
    [84, bottom - 24, -Math.PI / 2],
  ];
  for (const [x, y, rot] of corners) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.lineWidth = 2;
    for (let r = 30; r <= 90; r += 20) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI / 2);
      ctx.stroke();
    }
    for (let i = 0; i <= 4; i++) {
      const a = (i / 4) * (Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 90, Math.sin(a) * 90);
      ctx.stroke();
    }
    ctx.restore();
  }
  // ruitjes boven en onder in het midden
  ctx.fillStyle = gold;
  for (const y of [60, bottom]) {
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-12, -12, 24, 24);
    ctx.restore();
  }
}

/** Eén takje met blaadjes langs een boog. */
function drawBranch(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number, leaf: string, stem: string, seed: number) {
  const rnd = seeded(seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = stem;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -length * 0.18, length, 0);
  ctx.stroke();
  const leaves = Math.round(length / 34);
  for (let i = 1; i <= leaves; i++) {
    const t = i / (leaves + 1);
    const px = t * length;
    const py = -length * 0.18 * 2 * t * (1 - t) * 1;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(side * (0.7 + rnd() * 0.3) - 0.2);
      ctx.fillStyle = leaf;
      ctx.globalAlpha = 0.75 + rnd() * 0.25;
      const s = 1 - t * 0.45;
      ctx.beginPath();
      ctx.ellipse(0, side * -22 * s, 11 * s, 26 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** "Bloemen": takjes in de hoeken, bloemetjes en een dunne lijst. */
function drawBotanical(ctx: CanvasRenderingContext2D, palette: Palette) {
  const [, soft, accent, dark] = palette;
  const W = CARD_W;
  const bottom = CARD_H - FOOTER_H;
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 70, W - 140, bottom - 140);
  ctx.globalAlpha = 1;
  const leaf = mix(dark, accent);
  drawBranch(ctx, 20, 250, -0.75, 330, leaf, dark, 3);
  drawBranch(ctx, 40, 110, -0.05, 300, accent, dark, 5);
  drawBranch(ctx, W - 20, 250, Math.PI + 0.75, 330, leaf, dark, 9);
  drawBranch(ctx, W - 40, 110, Math.PI + 0.05, 300, accent, dark, 13);
  drawBranch(ctx, 30, bottom - 40, -0.35, 280, leaf, dark, 17);
  drawBranch(ctx, W - 30, bottom - 40, Math.PI + 0.35, 280, leaf, dark, 19);
  // bloemetjes
  const flowers: [number, number, number][] = [
    [150, 150, 34],
    [W - 150, 150, 34],
    [110, bottom - 110, 26],
    [W - 110, bottom - 110, 26],
  ];
  for (const [x, y, r] of flowers) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.fillStyle = soft;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.35, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** "Ballonnen": een tros ballonnen links en rechts bovenin. */
function drawBalloons(ctx: CanvasRenderingContext2D, palette: Palette) {
  const [, soft, accent, dark] = palette;
  const W = CARD_W;
  const colors = [accent, soft, dark, accent, soft];
  const sets: [number, number][] = [
    [170, 190],
    [W - 170, 190],
  ];
  sets.forEach(([bx, by], si) => {
    const rnd = seeded(21 + si);
    const knot = { x: bx + (si ? -40 : 40), y: by + 230 };
    for (let i = 0; i < 5; i++) {
      const x = bx + (rnd() - 0.5) * 220;
      const y = by + (rnd() - 0.5) * 170;
      const r = 54 + rnd() * 18;
      // touwtje
      ctx.strokeStyle = dark;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y + r * 1.2);
      ctx.quadraticCurveTo((x + knot.x) / 2 + 20, (y + knot.y) / 2, knot.x, knot.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      // ballon
      ctx.fillStyle = colors[(i + si) % colors.length];
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 9, y + r * 1.2 + 10);
      ctx.lineTo(x + 9, y + r * 1.2 + 10);
      ctx.lineTo(x, y + r * 1.2 - 4);
      ctx.fill();
      // glans
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(x - r * 0.35, y - r * 0.45, r * 0.16, r * 0.3, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  });
  // confetti onderaan
  const rnd = seeded(31);
  for (let i = 0; i < 40; i++) {
    const x = rnd() * W;
    const y = CARD_H - FOOTER_H - 20 - rnd() * 90;
    if (x > 220 && x < W - 220) continue;
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(x, y, 5 + rnd() * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** "Feestavond": donkerblauwe hemel met sterren en twinkels. */
function drawStarryNight(ctx: CanvasRenderingContext2D, palette: Palette) {
  const [bg, soft, accent] = palette;
  const W = CARD_W;
  const H = CARD_H - FOOTER_H;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, bg);
  g.addColorStop(1, soft);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const rnd = seeded(41);
  for (let i = 0; i < 160; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    ctx.fillStyle = i % 9 === 0 ? accent : "#ffffff";
    ctx.globalAlpha = 0.25 + rnd() * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, 1 + rnd() * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // grote twinkels
  const sparkles: [number, number, number][] = [
    [140, 160, 34],
    [W - 160, 230, 26],
    [200, H - 170, 22],
    [W - 130, H - 120, 36],
    [W / 2, 90, 18],
  ];
  ctx.fillStyle = accent;
  for (const [x, y, r] of sparkles) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
  }
  // dunne gouden lijst
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 60, W - 120, H - 110);
  ctx.globalAlpha = 1;
}

/** Mengt twee "#RRGGBB"-kleuren half om half. */
function mix(a: string, b: string): string {
  const p = (h: string) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(h.trim());
    const n = m ? parseInt(m[1], 16) : 0x888888;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round((v + y[i]) / 2).toString(16).padStart(2, "0")).join("")}`;
}
