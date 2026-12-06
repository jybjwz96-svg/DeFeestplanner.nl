"use client";

import Link from "@/components/SmartLink";
import { useEffect, useState } from "react";
import { Gift } from "lucide-react";
import { decodeTicket, type Ticket } from "@/lib/lootjes";
import { formatDateNl } from "@/lib/invitation";

export function LootjeView() {
  const [ticket, setTicket] = useState<Ticket | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  useEffect(() => setTicket(decodeTicket(window.location.hash.replace(/^#/, ""))), []);

  if (ticket === undefined) return <div className="card h-64 animate-pulse bg-sand-100/60" />;
  if (!ticket)
    return (
      <div className="card p-8 text-center">
        <p className="text-lg">Dit linkje werkt niet (helemaal).</p>
        <p className="mt-2 text-sm text-ink-soft">Kopieer de hele link uit je bericht, of vraag de organisator om hem opnieuw te sturen.</p>
      </div>
    );

  const isSint = /sint|klaas|pakjes/i.test(ticket.title);
  return (
    <div className="card overflow-hidden text-center">
      <div className="bg-[linear-gradient(120deg,#f6e1d4,#fcfaf6_55%,#e3eadb)] px-6 py-10">
        <p className="eyebrow">{ticket.title}</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Hoi {ticket.giver}!</h1>
        {!open ? (
          <>
            <p className="mt-3 text-ink-soft">Zorg dat niemand meekijkt…</p>
            <button type="button" className="btn btn-primary mt-6 px-6 py-3 text-base" onClick={() => setOpen(true)}>
              <Gift className="h-5 w-5" /> Open mijn lootje
            </button>
          </>
        ) : (
          <div className="animate-fade-up">
            <p className="mt-4 text-ink-soft">Jij hebt getrokken:</p>
            <p className="mt-2 font-display text-5xl font-semibold text-accent sm:text-6xl">{ticket.receiver}</p>
            <p className="mt-4 text-sm text-ink-soft">
              {[ticket.budget && `Bedrag: ${ticket.budget}`, ticket.date && formatDateNl(ticket.date)].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-2 text-xs text-ink-muted">Sssst, niet verklappen! Je kunt dit linkje later opnieuw openen.</p>
          </div>
        )}
      </div>
      {open && (
        <div className="flex flex-wrap justify-center gap-2 p-5">
          {isSint && (
            <Link href="/teksten?soort=sinterklaasgedicht" className="btn btn-secondary">
              ✍️ Hulp bij het gedicht
            </Link>
          )}
          <Link href="/wenslijst" className="btn btn-secondary">
            🎁 Wenslijst maken
          </Link>
          <Link href="/lootjes" className="btn btn-ghost">
            Zelf lootjes trekken
          </Link>
        </div>
      )}
    </div>
  );
}
