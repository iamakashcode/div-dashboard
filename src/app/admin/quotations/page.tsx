import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, Card, Badge, EmptyState } from "@/components/ui";
import { formatINR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statusColor = { DRAFT: "gray", SENT: "blue", ACCEPTED: "green", REJECTED: "red" } as const;

export default async function QuotationsPage() {
  const quotations = await prisma.quotation.findMany({
    orderBy: { createdAt: "desc" },
    include: { client: true },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <PageHeader title="Quotations" subtitle={`${quotations.length} total`} />
        <Link
          href="/admin/quotations/new"
          className="h-10 rounded-lg bg-gray-900 px-4 text-sm font-medium leading-10 text-white hover:bg-gray-800"
        >
          + New quotation
        </Link>
      </div>

      {quotations.length === 0 ? (
        <EmptyState message="No quotations yet. Build your first one." />
      ) : (
        <Card className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-gray-500">
                <th className="px-5 py-3 font-medium">Number</th>
                <th className="px-5 py-3 font-medium">Billed to</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Issued</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {quotations.map((q) => (
                <tr key={q.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-mono text-xs text-gray-700">{q.number}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">{q.billedToName}</td>
                  <td className="px-5 py-3">{formatINR(q.total)}</td>
                  <td className="px-5 py-3 text-gray-500">{formatDate(q.issuedDate)}</td>
                  <td className="px-5 py-3">
                    <Badge color={statusColor[q.status]}>{q.status}</Badge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/admin/quotations/${q.id}`} className="text-sm text-blue-600 hover:underline">
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
