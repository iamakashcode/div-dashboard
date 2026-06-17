import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { quotationFontVars } from "@/lib/fonts";
import { QuotationDocument, type QuotationItem } from "@/components/quotation-document";
import { PrintButton } from "@/components/print-button";
import { DeleteQuotationButton } from "@/components/delete-quotation-button";
import { setQuotationStatus, duplicateQuotation } from "@/app/admin/quotations/actions";
import { Download, Copy, Pencil } from "lucide-react";
import { formatINR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function QuotationViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const q = await prisma.quotation.findUnique({ where: { id } });
  if (!q) notFound();

  const items = (q.items as unknown as QuotationItem[]) ?? [];

  const data = {
    number: q.number,
    issuedDate: formatDate(q.issuedDate),
    validDays: q.validDays,
    fromName: q.fromName,
    fromDetails: q.fromDetails ?? "",
    billedToName: q.billedToName,
    billedToDesc: q.billedToDesc ?? "",
    items,
    subtotalStr: formatINR(q.subtotal),
    taxLabel: q.taxLabel ?? "",
    taxStr: formatINR(q.taxAmount),
    totalStr: formatINR(q.total),
    terms: q.terms ?? "",
    paymentTo: q.paymentTo ?? "",
  };

  return (
    <div className={quotationFontVars}>
      {/* Toolbar — hidden when printing */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/quotations" className="text-sm text-blue-600 hover:underline">
            ← All quotations
          </Link>
          <h1 className="mt-1 font-mono text-lg font-bold text-gray-900">{q.number}</h1>
        </div>
        <div className="flex items-center gap-3">
          <form action={setQuotationStatus} className="flex items-center gap-2">
            <input type="hidden" name="id" value={q.id} />
            <select name="status" defaultValue={q.status} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option value="DRAFT">Draft</option>
              <option value="SENT">Sent</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <button className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50">Update</button>
          </form>
          <Link
            href={`/admin/quotations/${q.id}/edit`}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            <Pencil size={15} /> Edit
          </Link>
          <form action={duplicateQuotation}>
            <input type="hidden" name="id" value={q.id} />
            <button className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50">
              <Copy size={15} /> Duplicate
            </button>
          </form>
          <a
            href={`/admin/quotations/${q.id}/pdf`}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            <Download size={15} /> Download PDF
          </a>
          <PrintButton />
          <DeleteQuotationButton id={q.id} number={q.number} />
        </div>
      </div>

      {/* Document on the cream desk */}
      <div className="quotation-desk flex justify-center rounded-xl bg-[#EDEAE3] p-8">
        <QuotationDocument data={data} />
      </div>
    </div>
  );
}
