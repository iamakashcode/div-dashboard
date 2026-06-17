import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { PageHeader, Card, Badge, EmptyState } from "@/components/ui";
import { formatINR, formatDate, daysUntil } from "@/lib/utils";
import { RenewButton } from "@/components/renew-button";

export default async function ClientRenewalsPage() {
  const user = await requireRole("CLIENT");
  const client = await prisma.client.findUnique({
    where: { userId: user.id },
    include: {
      services: { orderBy: { renewalDate: "asc" } },
      payments: {
        where: { status: "PAID" },
        orderBy: { paidAt: "desc" },
        include: { service: true },
      },
    },
  });

  if (!client) return <EmptyState message="Profile not found." />;

  return (
    <div>
      <PageHeader title="Renewals & billing" subtitle="Renew services and view payment history" />

      <h2 className="mb-3 text-sm font-semibold text-gray-700">Your services</h2>
      {client.services.length === 0 ? (
        <EmptyState message="No services on your account yet." />
      ) : (
        <div className="space-y-3">
          {client.services.map((s) => {
            const days = daysUntil(s.renewalDate);
            return (
              <Card key={s.id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{s.name}</p>
                  <p className="text-sm text-gray-500">
                    {formatINR(s.amount)} · {s.billingCycle} · renews {formatDate(s.renewalDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge color={!s.active ? "gray" : days < 0 ? "red" : days <= 15 ? "yellow" : "green"}>
                    {!s.active ? "Inactive" : days < 0 ? `${-days}d overdue` : `in ${days}d`}
                  </Badge>
                  <RenewButton serviceId={s.id} />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <h2 className="mb-3 mt-8 text-sm font-semibold text-gray-700">Payment history</h2>
      {client.payments.length === 0 ? (
        <EmptyState message="No payments yet." />
      ) : (
        <Card className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-gray-500">
                <th className="px-5 py-3 font-medium">Invoice</th>
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Paid on</th>
              </tr>
            </thead>
            <tbody>
              {client.payments.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-mono text-xs text-gray-700">{p.invoiceNumber}</td>
                  <td className="px-5 py-3 text-gray-600">{p.service?.name ?? "—"}</td>
                  <td className="px-5 py-3">{formatINR(p.amount)}</td>
                  <td className="px-5 py-3 text-gray-500">{formatDate(p.paidAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
