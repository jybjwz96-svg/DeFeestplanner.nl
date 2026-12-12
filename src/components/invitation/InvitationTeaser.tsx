"use client";

import Link from "@/components/SmartLink";
import { useEffect, useRef } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import type { InvitationData } from "@/lib/invitation";

/** Zelfde maten als in drawInvitation (vast), zodat de tekencode pas geladen wordt als de kaart in beeld komt. */
const CARD_W = 1080;
const CARD_H = 1350;

const DEMO: InvitationData = {
  intro: "Proost op het nieuwe jaar!",
  title: "Oud en Nieuw",
  date: "2026-12-31",
  time: "20:00",
  endTime: "",
  location: "Bij ons thuis",
  note: "Samen aftellen naar middernacht",
  host: "",
  styleId: "",
  partyType: "",
  design: "goud",
  sticker: "🥂",
  dresscode: "Glitter & goud",
};

/** Blok op de homepage: een echte voorbeeldkaart met de knop naar de uitnodigingsmaker. */
export function InvitationTeaser() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let cancelled = false;
    // Pas tekenen als de kaart bijna in beeld is: scheelt rekenwerk en code bij het openen van de homepage.
    const start = async () => {
      const { drawInvitation, siteFonts } = await import("./drawInvitation");
      const draw = () => {
        const ctx = ref.current?.getContext("2d");
        if (ctx && !cancelled) drawInvitation(ctx, DEMO, ["#141217", "#2E2820", "#D4AF37", "#F6ECD6"], siteFonts());
      };
      draw();
      const f = siteFonts();
      Promise.all([document.fonts.load(`600 80px ${f.display}`), document.fonts.load(`500 40px ${f.sans}`)])
        .catch(() => undefined)
        .then(draw);
    };
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      void start();
      return () => {
        cancelled = true;
      };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void start();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  return (
    <Link href="/uitnodiging" className="group grid grid-cols-[7.5rem_1fr] items-center gap-4 overflow-hidden rounded-[var(--radius-card)] bg-[#1c1916] p-4 text-white shadow-[var(--shadow-lift)] sm:grid-cols-[11rem_1fr] sm:gap-8 sm:p-6">
      <canvas ref={ref} width={CARD_W} height={CARD_H} className="block h-auto w-full rounded-xl shadow-lg ring-1 ring-white/10 transition duration-500 group-hover:-rotate-2 group-hover:scale-[1.03]" aria-label="Voorbeeld van een luxe uitnodiging" role="img" />
      <div>
        <p className="inline-flex items-center gap-1 rounded-full bg-[#E9C46A]/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#E9C46A]">
          <Sparkles className="h-3 w-3" /> Nieuw: luxe ontwerpen
        </p>
        <h2 className="mt-2 text-xl font-semibold text-white sm:text-3xl">Maak je uitnodiging</h2>
        <p className="mt-1 text-sm text-white/75 sm:text-base">Gratis, in een minuut klaar. Met tekstideeën, je eigen foto en aanmelden via WhatsApp.</p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#E9C46A] px-4 py-2 text-sm font-semibold text-[#1c1916]">
          Maak er een <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
