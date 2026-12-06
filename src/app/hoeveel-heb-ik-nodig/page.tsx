import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { AmountCalculator } from "@/components/amounts/AmountCalculator";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Hoeveel eten en drinken heb ik nodig? Rekenhulp voor je feest",
  description: "Vul het aantal gasten in en zie meteen hoeveel drinken, hapjes, ijs, bekers en borden je nodig hebt voor je feest. Gratis en zonder account.",
  alternates: { canonical: "/hoeveel-heb-ik-nodig" },
};

export default async function HoeveelPage({ searchParams }: { searchParams: Promise<{ gasten?: string | string[] }> }) {
  const { gasten } = await searchParams;
  const n = typeof gasten === "string" ? Number(gasten) : NaN;
  const initialGuests = Number.isInteger(n) && n > 0 && n <= 500 ? n : undefined;

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <JsonLd data={breadcrumbLd([["Hoeveel heb ik nodig?", "/hoeveel-heb-ik-nodig"]])} />
      <p className="eyebrow">Rekenhulp</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Hoeveel heb ik nodig?</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">Vul je gasten in en zie meteen hoeveel eten, drinken en spullen je moet halen.</p>
      <div className="mt-6">
        <AmountCalculator initialGuests={initialGuests} />
      </div>
      <p className="mt-8 text-sm text-ink-muted">
        Meer weten? Lees de gids{" "}
        <Link href="/gidsen/hoeveel-eten-en-drinken-per-persoon" className="text-accent underline">
          hoeveel eten en drinken per persoon
        </Link>
        , of laat iedereen iets meenemen met{" "}
        <Link href="/wie-neemt-wat-mee" className="text-accent underline">
          Wie neemt wat mee?
        </Link>
      </p>
    </div>
  );
}
