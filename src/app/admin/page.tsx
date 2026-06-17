import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, StatCard, Card, Badge } from "@/components/ui";
import { formatINR, formatDate, daysUntil, startOfThisMonth, daysFromNow } from "@/lib/utils";

export default async function AdminOverview() {
  const startOfMonth = startOfThisMonth();
  const in30 = daysFromNow(30);

  const [clientCount, openTasks, paidThisMonth, upcomingRenewals, openQueries, recentClients] =
    await Promise.all([
      prisma.client.count(),
      prisma.task.count({ where: { status: { not: "DONE" } } }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: "PAID", paidAt: { gte: startOfMonth } },
      }),
      prisma.service.findMany({
        where: { active: true, renewalDate: { lte: in30 } },
        orderBy: { renewalDate: "asc" },
        include: { client: true },
        take: 8,
      }),
      prisma.query.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
      prisma.client.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { user: true },
      }),
    ]);

  return (
    <div>
      <PageHeader title="Overview" subtitle="Your agency at a glance" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total clients" value={clientCount} />
        <StatCard label="Open tasks" value={openTasks} />
        <StatCard
          label="Revenue this month"
          value={formatINR(paidThisMonth._sum.amount ?? 0)}
        />
        <StatCard label="Open queries" value={openQueries} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Renewals in next 30 days</h2>
            <Link href="/admin/renewals" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          {upcomingRenewals.length === 0 ? (
            <p className="text-sm text-gray-500">Nothing due soon.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {upcomingRenewals.map((s) => {
                const days = daysUntil(s.renewalDate);
                return (
                  <li key={s.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{s.client.companyName}</p>
                      <p className="text-xs text-gray-500">{s.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">{formatDate(s.renewalDate)}</p>
                      <Badge color={days < 0 ? "red" : days <= 7 ? "yellow" : "gray"}>
                        {days < 0 ? `${-days}d overdue` : `in ${days}d`}
                      </Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">New clients</h2>
            <Link href="/admin/clients" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          {recentClients.length === 0 ? (
            <p className="text-sm text-gray-500">No clients yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentClients.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{c.companyName}</p>
                    <p className="text-xs text-gray-500">{c.user.email}</p>
                  </div>
                  <span className="text-xs text-gray-400">{formatDate(c.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
