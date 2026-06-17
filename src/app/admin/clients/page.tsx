import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, Card, Badge, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: true,
      _count: { select: { projects: true, services: true } },
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <PageHeader title="Clients" subtitle={`${clients.length} total`} />
        <Link
          href="/admin/clients/new"
          className="h-10 rounded-lg bg-gray-900 px-4 text-sm font-medium leading-10 text-white hover:bg-gray-800"
        >
          + Add client
        </Link>
      </div>

      {clients.length === 0 ? (
        <EmptyState message="No clients yet. Add your first client to get started." />
      ) : (
        <Card className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-gray-500">
                <th className="px-5 py-3 font-medium">Company</th>
                <th className="px-5 py-3 font-medium">Contact</th>
                <th className="px-5 py-3 font-medium">Projects</th>
                <th className="px-5 py-3 font-medium">Services</th>
                <th className="px-5 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium text-gray-900">{c.companyName}</td>
                  <td className="px-5 py-3 text-gray-600">
                    {c.user.name}
                    <span className="block text-xs text-gray-400">{c.user.email}</span>
                  </td>
                  <td className="px-5 py-3">
                    <Badge color="blue">{c._count.projects}</Badge>
                  </td>
                  <td className="px-5 py-3">
                    <Badge color="purple">{c._count.services}</Badge>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{formatDate(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
