import { ICONS } from "./iconMap";

/** Rendert een lucide-icoon op naam (namen komen uit de catalogusdata). */
export function Icon({ name, className, strokeWidth = 1.75 }: { name: string; className?: string; strokeWidth?: number }) {
  const C = ICONS[name] ?? ICONS.CircleHelp;
  return <C className={className} strokeWidth={strokeWidth} aria-hidden />;
}
