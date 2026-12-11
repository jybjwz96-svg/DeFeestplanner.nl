import { pinCard, pinterestSaveUrl, type PinKind } from "@/lib/pin";

/**
 * Knop "Bewaar op Pinterest": opent Pinterest met het staande pin-plaatje van deze pagina.
 * Een gewone link, zonder script van Pinterest (sneller en zonder cookies).
 */
export function PinButton({ kind, slug, className = "" }: { kind: PinKind; slug: string; className?: string }) {
  const card = pinCard(kind, slug);
  if (!card) return null;
  return (
    <a
      href={pinterestSaveUrl(card)}
      target="_blank"
      rel="noopener nofollow"
      data-pin={`${kind}/${slug}`}
      className={`inline-flex items-center gap-2 rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-sm font-medium text-ink shadow-sm transition hover:border-[#e60023] hover:text-[#e60023] ${className}`}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <circle cx="12" cy="12" r="12" fill="#e60023" />
        <path
          fill="#fff"
          d="M12.3 4.5c-4.2 0-6.3 3-6.3 5.5 0 1.5.6 2.9 1.8 3.4.2.1.4 0 .4-.2l.2-.7c.1-.2 0-.3-.1-.5-.4-.4-.6-1-.6-1.8 0-2.3 1.7-4.3 4.5-4.3 2.4 0 3.8 1.5 3.8 3.5 0 2.6-1.2 4.9-2.9 4.9-1 0-1.7-.8-1.4-1.8.3-1.1.8-2.4.8-3.2 0-.7-.4-1.4-1.2-1.4-1 0-1.7 1-1.7 2.3 0 .8.3 1.4.3 1.4l-1.1 4.7c-.3 1.4 0 3.1 0 3.3 0 .1.1.1.2.1.1-.1 1-1.3 1.4-2.5l.6-2.2c.3.6 1.1 1.1 2 1.1 2.7 0 4.5-2.4 4.5-5.7 0-2.5-2.1-4.8-5.3-4.8z"
        />
      </svg>
      Bewaar op Pinterest
    </a>
  );
}
