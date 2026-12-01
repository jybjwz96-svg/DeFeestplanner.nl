import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanByEditToken } from "@/lib/db/plans";
import { listCategories } from "@/lib/db/catalog";
import { PrintView, type PrintPart } from "@/components/PrintView";

export const metadata: Metadata = { title: "Printen", robots: { index: false } };

export default async function HelperPrintPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ deel?: string }> }) {
  const { token } = await params;
  const { deel } = await searchParams;
  const detail = await getPlanByEditToken(token);
  if (!detail) notFound();
  const part: PrintPart = deel === "checklist" || deel === "boodschappen" ? deel : "alles";
  return <PrintView detail={detail} categories={await listCategories()} part={part} backHref={`/samen/${token}`} />;
}
