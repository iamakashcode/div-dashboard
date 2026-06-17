import { prisma } from "@/lib/prisma";
import { PageHeader, Card, Badge, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { setQueryStatus, replyToQuery } from "@/app/admin/actions";

const statusColor = {
  OPEN: "red",
  IN_PROGRESS: "yellow",
  RESOLVED: "green",
  CLOSED: "gray",
} as const;

export default async function AdminQueriesPage() {
  const queries = await prisma.query.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      client: true,
      project: true,
      messages: { include: { author: true }, orderBy: { createdAt: "asc" } },
    },
  });

  return (
    <div>
      <PageHeader title="Queries" subtitle="Support requests raised by clients" />
      {queries.length === 0 ? (
        <EmptyState message="No queries yet." />
      ) : (
        <div className="space-y-4">
          {queries.map((q) => (
            <Card key={q.id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-gray-900">{q.subject}</p>
                  <p className="text-xs text-gray-500">
                    {q.client.companyName}
                    {q.project ? ` · ${q.project.name}` : ""} · {formatDate(q.createdAt)}
                  </p>
                </div>
                <Badge color={statusColor[q.status]}>{q.status.replace("_", " ")}</Badge>
              </div>

              <div className="mt-3 space-y-2">
                {q.messages.map((m) => (
                  <div key={m.id} className="rounded-lg bg-gray-50 px-3 py-2 text-sm">
                    <p className="text-xs font-medium text-gray-500">
                      {m.author.name} ({m.author.role})
                    </p>
                    <p className="text-gray-800">{m.body}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <form action={replyToQuery} className="flex flex-1 gap-2">
                  <input type="hidden" name="queryId" value={q.id} />
                  <input
                    name="body"
                    placeholder="Write a reply…"
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
                  />
                  <button className="rounded-lg bg-gray-900 px-4 text-sm font-medium text-white hover:bg-gray-800">
                    Reply
                  </button>
                </form>
                <form action={setQueryStatus} className="flex gap-2">
                  <input type="hidden" name="id" value={q.id} />
                  <select
                    name="status"
                    defaultValue={q.status}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                  <button className="rounded-lg border border-gray-300 px-3 text-sm hover:bg-gray-50">
                    Update
                  </button>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
