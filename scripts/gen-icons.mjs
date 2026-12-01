// Genereert src/components/iconMap.ts met alle iconen die in de catalogusdata worden gebruikt.
// Gebruik: node scripts/gen-icons.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const lucide = require("lucide-react");
const root = path.resolve(import.meta.dirname, "..");
const files = ["src/data", "src/lib/types.ts"].flatMap((p) => {
  const full = path.join(root, p);
  return fs.statSync(full).isDirectory() ? fs.readdirSync(full).map((f) => path.join(full, f)) : [full];
});
const names = new Set(["CircleHelp", "Package", "Tag"]);
for (const f of files) for (const m of fs.readFileSync(f, "utf8").matchAll(/icon: "([A-Za-z0-9]+)"/g)) names.add(m[1]);
const missing = [...names].filter((n) => !lucide[n]);
if (missing.length) {
  console.error("Onbekende iconen:", missing.join(", "));
  process.exit(1);
}
const sorted = [...names].sort();
const out = `// Automatisch gegenereerd door scripts/gen-icons.mjs — niet handmatig bewerken.
import { ${sorted.join(", ")} } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const ICONS: Record<string, LucideIcon> = { ${sorted.join(", ")} };
`;
fs.writeFileSync(path.join(root, "src/components/iconMap.ts"), out);
console.log(`${sorted.length} iconen geschreven`);
