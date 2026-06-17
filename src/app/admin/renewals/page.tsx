import { prisma } from "@/lib/prisma";
import { PageHeader, Card, Badge, EmptyState } from "@/components/ui";
import { formatINR, formatDate, daysUntil } from "@/lib/utils";

export default async function AdminRenewalsPage() {
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { renewalDate: "asc" },
    include: { client: true },
  });

  return (
    <div>
      <PageHeader title="Renewals" subtitle="All active services and their next renewal dates" />
      {services.length === 0 ? (
        <EmptyState message="No active services yet." />
      ) : (
        <Card className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-gray-500">
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Cycle</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Renews</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => {
                const days = daysUntil(s.renewalDate);
                return (
                  <tr key={s.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-5 py-3 font-medium text-gray-900">{s.client.companyName}</td>
                    <td className="px-5 py-3 text-gray-600">{s.name}</td>
                    <td className="px-5 py-3 text-gray-500">{s.billingCycle}</td>
                    <td className="px-5 py-3">{formatINR(s.amount)}</td>
                    <td className="px-5 py-3">{formatDate(s.renewalDate)}</td>
                    <td className="px-5 py-3">
                      <Badge color={days < 0 ? "red" : days <= 30 ? "yellow" : "green"}>
                        {days < 0 ? `${-days}d overdue` : `in ${days}d`}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
