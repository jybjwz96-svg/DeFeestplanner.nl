export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <circle cx="16" cy="16" r="16" fill="var(--color-accent)" />
        <path d="M7 12c3 3.2 6 4.6 9 4.6s6-1.4 9-4.6" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <circle cx="10" cy="15.2" r="1.7" fill="#FCE3B6" />
        <circle cx="16" cy="16.8" r="1.7" fill="#fff" />
        <circle cx="22" cy="15.2" r="1.7" fill="#FCE3B6" />
        <path d="M11 22.5h10" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
      </svg>
      <span className="font-display text-lg font-semibold tracking-tight text-ink">
        DeFeestplanners<span className="text-accent">.nl</span>
      </span>
    </span>
  );
}
