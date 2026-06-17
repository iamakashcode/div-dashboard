import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { PageHeader, Card, Badge, StatCard, EmptyState } from "@/components/ui";
import { formatINR, formatDate, daysUntil } from "@/lib/utils";

const projectStatusColor = {
  PLANNING: "gray",
  IN_PROGRESS: "blue",
  REVIEW: "yellow",
  COMPLETED: "green",
  ON_HOLD: "red",
} as const;

export default async function ClientOverview() {
  const user = await requireRole("CLIENT");
  const client = await prisma.client.findUnique({
    where: { userId: user.id },
    include: {
      projects: { orderBy: { updatedAt: "desc" } },
      services: { where: { active: true }, orderBy: { renewalDate: "asc" } },
    },
  });

  if (!client) return <EmptyState message="Your profile is being set up. Please contact support." />;

  const nextRenewal = client.services[0];

  return (
    <div>
      <PageHeader title={`Welcome, ${client.companyName}`} subtitle="Your account at a glance" />

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Active projects" value={client.projects.length} />
        <StatCard label="Active services" value={client.services.length} />
        <StatCard
          label="Next renewal"
          value={nextRenewal ? formatDate(nextRenewal.renewalDate) : "—"}
          hint={nextRenewal ? nextRenewal.name : undefined}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Projects</h2>
            <Link href="/client/projects" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          {client.projects.length === 0 ? (
            <p className="text-sm text-gray-500">No projects yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {client.projects.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5">
                  <span className="text-sm font-medium text-gray-900">{p.name}</span>
                  <Badge color={projectStatusColor[p.status]}>{p.status.replace("_", " ")}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Upcoming renewals</h2>
            <Link href="/client/renewals" className="text-sm text-blue-600 hover:underline">
              Manage
            </Link>
          </div>
          {client.services.length === 0 ? (
            <p className="text-sm text-gray-500">No active services.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {client.services.slice(0, 5).map((s) => {
                const days = daysUntil(s.renewalDate);
                return (
                  <li key={s.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{s.name}</p>
                      <p className="text-xs text-gray-500">{formatINR(s.amount)} · {s.billingCycle}</p>
                    </div>
                    <Badge color={days < 0 ? "red" : days <= 15 ? "yellow" : "gray"}>
                      {formatDate(s.renewalDate)}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
