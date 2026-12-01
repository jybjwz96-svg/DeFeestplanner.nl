import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOwnerId } from "@/lib/api";
import { getPlan, getPlanOwner } from "@/lib/db/plans";
import { listCategories } from "@/lib/db/catalog";
import { PrintView, type PrintPart } from "@/components/PrintView";

export const metadata: Metadata = { title: "Printen", robots: { index: false } };

export default async function PrintPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ deel?: string }> }) {
  const { id } = await params;
  const { deel } = await searchParams;
  const detail = (await getPlan(id));
  const me = await getOwnerId();
  if (!detail || !me || me !== (await getPlanOwner(id))) notFound();
  const part: PrintPart = deel === "checklist" || deel === "boodschappen" ? deel : "alles";
  return <PrintView detail={detail} categories={(await listCategories())} part={part} backHref={`/planning/${id}`} />;
}
