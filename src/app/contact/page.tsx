import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { Mail } from "lucide-react";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { CONTACT_EMAIL, SITE_NAME, abs } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Vraag, tip of idee voor DeFeestplanners.nl? Mail ons op info@defeestplanners.nl. We lezen alles en reageren zo snel mogelijk.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-page max-w-2xl pt-8 pb-12 sm:pt-12">
      <JsonLd
        data={[
          breadcrumbLd([["Contact", "/contact"]]),
          { "@context": "https://schema.org", "@type": "ContactPage", url: abs("/contact"), about: { "@type": "Organization", name: SITE_NAME, url: abs("/"), email: CONTACT_EMAIL } },
        ]}
      />
      <p className="eyebrow">Contact</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Vraag of idee?</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">Heb je een vraag, zie je iets wat niet klopt, of heb je een goed idee voor de site? Stuur ons een mailtje. We lezen alles en reageren zo snel mogelijk.</p>
      <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-primary mt-6">
        <Mail className="h-4 w-4" /> {CONTACT_EMAIL}
      </a>
      <p className="mt-8 text-sm text-ink-soft">
        Zoek je hulp bij het plannen? Kijk eerst even bij de{" "}
        <Link href="/gidsen" className="underline hover:text-accent">
          gidsen
        </Link>{" "}
        of begin meteen met{" "}
        <Link href="/feesten" className="underline hover:text-accent">
          je eigen checklist
        </Link>
        .
      </p>
    </div>
  );
}
