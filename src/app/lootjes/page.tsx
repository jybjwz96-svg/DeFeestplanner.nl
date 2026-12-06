import type { Metadata } from "next";
import { LootjesMaker } from "@/components/ideas/LootjesMaker";

export const metadata: Metadata = {
  title: "Lootjes trekken online voor Sinterklaas of Kerst",
  description: "Trek gratis en zonder account lootjes. Iedereen krijgt een eigen WhatsApp-linkje en ziet alleen wie hij zelf heeft getrokken.",
  alternates: { canonical: "/lootjes" },
};

export default function LootjesPage() {
  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Sinterklaas en Kerst</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Lootjes trekken</h1>
      <p className="mt-3 text-lg leading-relaxed text-ink-soft">
        Vul de namen in en trek de lootjes. Iedereen krijgt een eigen linkje via WhatsApp en ziet alleen wie hij zelf heeft. Niemand trekt zichzelf, en partners kun je uitsluiten.
      </p>
      <div className="mt-8">
        <LootjesMaker />
      </div>
      <p className="mt-6 text-xs leading-relaxed text-ink-muted">
        Privacy: de trekking gebeurt op je eigen apparaat. Wij slaan geen namen op; wie wie heeft staat alleen versluierd in de linkjes zelf.
      </p>
    </div>
  );
}
