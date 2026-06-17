import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { quotationFontVars } from "@/lib/fonts";
import { QuotationBuilder, type QuotationInitial } from "@/app/admin/quotations/new/builder";
import type { QuotationItem } from "@/components/quotation-document";

export const dynamic = "force-dynamic";

export default async function EditQuotationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [q, clients] = await Promise.all([
    prisma.quotation.findUnique({ where: { id } }),
    prisma.client.findMany({ orderBy: { companyName: "asc" }, select: { id: true, companyName: true } }),
  ]);
  if (!q) notFound();

  const initial: QuotationInitial = {
    id: q.id,
    number: q.number,
    clientId: q.clientId,
    billedToName: q.billedToName,
    billedToDesc: q.billedToDesc ?? "",
    issuedDate: new Date(q.issuedDate).toISOString().slice(0, 10),
    validDays: q.validDays,
    fromDetails: q.fromDetails ?? "",
    items: (q.items as unknown as QuotationItem[]) ?? [],
    subtotalRupees: q.subtotal / 100,
    // Recover the tax rate from the stored amounts (taxLabel is just a caption).
    taxRate: q.subtotal > 0 ? Math.round((q.taxAmount / q.subtotal) * 100) : 0,
    terms: q.terms ?? "",
    paymentTo: q.paymentTo ?? "",
  };

  return (
    <div className={quotationFontVars}>
      <QuotationBuilder clients={clients} initial={initial} />
    </div>
  );
}
