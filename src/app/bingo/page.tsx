import type { Metadata } from "next";
import { BingoMaker } from "@/components/ideas/BingoMaker";

export const metadata: Metadata = {
  title: "Feestbingo maken en gratis printen",
  description: "Maak gratis unieke bingokaarten voor Kerst, Sinterklaas, een babyshower, bruiloft of feestavond. Printen of opslaan als PDF.",
  alternates: { canonical: "/bingo" },
};

export default function BingoPage() {
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <div className="no-print">
        <p className="eyebrow">Spelletjes</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Feestbingo om te printen</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Kies een thema en het aantal kaarten. Elke kaart is anders. Print ze uit of sla ze op als PDF, en het spel kan beginnen.
        </p>
      </div>
      <div className="mt-8">
        <BingoMaker />
      </div>
    </div>
  );
}
