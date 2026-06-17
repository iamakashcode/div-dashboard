import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { PageHeader, Card, Badge, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { createQuery, replyToQuery } from "@/app/client/actions";

const statusColor = {
  OPEN: "blue",
  IN_PROGRESS: "yellow",
  RESOLVED: "green",
  CLOSED: "gray",
} as const;

export default async function ClientQueriesPage() {
  const user = await requireRole("CLIENT");
  const client = await prisma.client.findUnique({
    where: { userId: user.id },
    include: {
      projects: { orderBy: { name: "asc" } },
      queries: {
        orderBy: { updatedAt: "desc" },
        include: { messages: { include: { author: true }, orderBy: { createdAt: "asc" } } },
      },
    },
  });

  if (!client) return <EmptyState message="Profile not found." />;

  const input =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none";

  return (
    <div>
      <PageHeader title="Support" subtitle="Raise a query and chat with our team" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1 h-fit">
          <h3 className="mb-3 text-sm font-semibold text-gray-900">Raise a new query</h3>
          <form action={createQuery} className="space-y-3">
            <input name="subject" required placeholder="Subject" className={input} />
            <select name="projectId" className={input} defaultValue="">
              <option value="">— General —</option>
              {client.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <textarea name="body" required rows={4} placeholder="How can we help?" className={input} />
            <button className="w-full rounded-lg bg-gray-900 py-2.5 text-sm font-medium text-white hover:bg-gray-800">
              Submit
            </button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {client.queries.length === 0 ? (
            <EmptyState message="You haven't raised any queries yet." />
          ) : (
            client.queries.map((q) => (
              <Card key={q.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{q.subject}</p>
                    <p className="text-xs text-gray-500">{formatDate(q.createdAt)}</p>
                  </div>
                  <Badge color={statusColor[q.status]}>{q.status.replace("_", " ")}</Badge>
                </div>
                <div className="mt-3 space-y-2">
                  {q.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-lg px-3 py-2 text-sm ${
                        m.author.role === "CLIENT" ? "bg-blue-50" : "bg-gray-50"
                      }`}
                    >
                      <p className="text-xs font-medium text-gray-500">
                        {m.author.role === "CLIENT" ? "You" : m.author.name}
                      </p>
                      <p className="text-gray-800">{m.body}</p>
                    </div>
                  ))}
                </div>
                {q.status !== "CLOSED" && (
                  <form action={replyToQuery} className="mt-3 flex gap-2">
                    <input type="hidden" name="queryId" value={q.id} />
                    <input name="body" placeholder="Reply…" className={input} />
                    <button className="rounded-lg bg-gray-900 px-4 text-sm font-medium text-white hover:bg-gray-800">
                      Send
                    </button>
                  </form>
                )}
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
