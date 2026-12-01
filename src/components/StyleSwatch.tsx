import type { PartyStyle, StyleMotif } from "@/data/styles";

/**
 * Geïllustreerde weergave van een feeststijl (voor stijlen zonder foto):
 * een vlak in de stijlkleuren met een eenvoudig patroon. Puur decoratief.
 */
export function StyleSwatch({ style, className = "" }: { style: PartyStyle; className?: string }) {
  const [bg, light, main, dark] = style.palette;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${light}, ${main})` }} aria-hidden>
      <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <Motif motif={style.motif ?? "dots"} colors={[bg, light, main, dark]} />
      </svg>
    </div>
  );
}

function Motif({ motif, colors }: { motif: StyleMotif; colors: [string, string, string, string] }) {
  const [bg, light, , dark] = colors;
  const soft = { fill: bg, opacity: 0.55 };
  switch (motif) {
    case "stripes":
      return (
        <g>
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={i * 20 - 30} y={-20} width={8} height={170} transform={`rotate(25 ${i * 20} 60)`} {...soft} />
          ))}
        </g>
      );
    case "waves":
      return (
        <g fill="none" stroke={bg} strokeOpacity={0.6} strokeWidth={3}>
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M0 ${15 + i * 20} q 25 -12 50 0 t 50 0 t 50 0 t 50 0`} />
          ))}
        </g>
      );
    case "confetti":
      return (
        <g>
          {Array.from({ length: 28 }, (_, i) => {
            const x = (i * 53) % 200;
            const y = (i * 37) % 120;
            const c = [bg, light, dark][i % 3];
            return i % 2 ? <circle key={i} cx={x} cy={y} r={3.5} fill={c} opacity={0.75} /> : <rect key={i} x={x} y={y} width={9} height={4} rx={1} fill={c} opacity={0.75} transform={`rotate(${(i * 47) % 180} ${x} ${y})`} />;
          })}
        </g>
      );
    case "stars":
      return (
        <g>
          {Array.from({ length: 16 }, (_, i) => {
            const x = (i * 61 + 10) % 200;
            const y = (i * 29 + 8) % 120;
            const r = 3 + (i % 3) * 2;
            return <path key={i} d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} fill={bg} opacity={0.8} />;
          })}
        </g>
      );
    case "leaves":
      return (
        <g>
          {Array.from({ length: 10 }, (_, i) => {
            const x = (i * 47 + 12) % 200;
            const y = (i * 31 + 20) % 120;
            return <path key={i} d={`M${x} ${y} q 14 -18 28 0 q -14 18 -28 0 Z`} fill={i % 2 ? bg : dark} opacity={i % 2 ? 0.55 : 0.3} transform={`rotate(${(i * 40) % 360} ${x + 14} ${y})`} />;
          })}
        </g>
      );
    case "diamonds":
      return (
        <g>
          {Array.from({ length: 30 }, (_, i) => {
            const x = (i % 6) * 40 + ((Math.floor(i / 6) % 2) * 20);
            const y = Math.floor(i / 6) * 26;
            return <path key={i} d={`M${x} ${y - 8} L${x + 8} ${y} L${x} ${y + 8} L${x - 8} ${y} Z`} {...soft} />;
          })}
        </g>
      );
    case "arches":
      return (
        <g fill="none" stroke={bg} strokeOpacity={0.6} strokeWidth={3}>
          {Array.from({ length: 5 }, (_, i) => (
            <path key={i} d={`M${20 + i * 40} 130 v-50 a 16 16 0 0 1 32 0 v50`} />
          ))}
        </g>
      );
    default:
      return (
        <g>
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={(i % 8) * 26 + ((Math.floor(i / 8) % 2) * 13)} cy={Math.floor(i / 8) * 26 + 8} r={5} {...soft} />
          ))}
        </g>
      );
  }
}
