import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { PageHeader, Card, Badge, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { createChangeRequest } from "@/app/client/actions";

const projectStatusColor = {
  PLANNING: "gray",
  IN_PROGRESS: "blue",
  REVIEW: "yellow",
  COMPLETED: "green",
  ON_HOLD: "red",
} as const;

const crColor = {
  SUBMITTED: "blue",
  ACCEPTED: "purple",
  IN_PROGRESS: "yellow",
  COMPLETED: "green",
  REJECTED: "red",
} as const;

export const dynamic = "force-dynamic";

export default async function ClientProjectsPage() {
  const user = await requireRole("CLIENT");
  const client = await prisma.client.findUnique({
    where: { userId: user.id },
    include: {
      projects: {
        orderBy: { createdAt: "desc" },
        include: {
          milestones: { orderBy: { createdAt: "asc" } },
          changeRequests: { orderBy: { createdAt: "desc" } },
        },
      },
    },
  });

  if (!client) return <EmptyState message="Profile not found." />;

  return (
    <div>
      <PageHeader title="Projects" subtitle="Track progress and request changes" />

      {client.projects.length === 0 ? (
        <EmptyState message="No projects yet. Your agency will set these up." />
      ) : (
        <div className="space-y-6">
          {client.projects.map((p) => (
            <Card key={p.id}>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{p.name}</h2>
                  {p.description && <p className="mt-1 text-sm text-gray-600">{p.description}</p>}
                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-sm text-blue-600 hover:underline"
                    >
                      {p.liveUrl}
                    </a>
                  )}
                </div>
                <Badge color={projectStatusColor[p.status]}>{p.status.replace("_", " ")}</Badge>
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Started {formatDate(p.startDate)} · Due {formatDate(p.dueDate)}
              </p>

              {p.milestones.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-sm font-medium text-gray-700">Milestones</p>
                  <ul className="space-y-1">
                    {p.milestones.map((m) => (
                      <li key={m.id} className="flex items-center gap-2 text-sm">
                        <span className={m.done ? "text-green-600" : "text-gray-300"}>●</span>
                        <span className={m.done ? "text-gray-400 line-through" : "text-gray-700"}>
                          {m.title}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-5 border-t border-gray-100 pt-5 lg:grid-cols-2">
                <div>
                  <p className="mb-2 text-sm font-medium text-gray-700">Change requests</p>
                  {p.changeRequests.length === 0 ? (
                    <p className="text-sm text-gray-400">None yet.</p>
                  ) : (
                    <ul className="space-y-2">
                      {p.changeRequests.map((cr) => (
                        <li key={cr.id} className="rounded-lg bg-gray-50 px-3 py-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-800">{cr.title}</span>
                            <Badge color={crColor[cr.status]}>{cr.status.replace("_", " ")}</Badge>
                          </div>
                          <p className="mt-1 text-xs text-gray-600">{cr.details}</p>
                          {cr.adminNote && (
                            <p className="mt-2 rounded bg-white px-2 py-1 text-xs text-gray-700">
                              <span className="font-medium text-gray-500">Team response: </span>
                              {cr.adminNote}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <p className="mb-2 text-sm font-medium text-gray-700">Request a change</p>
                  <form action={createChangeRequest} className="space-y-2">
                    <input type="hidden" name="projectId" value={p.id} />
                    <input
                      name="title"
                      required
                      placeholder="What needs changing?"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
                    />
                    <textarea
                      name="details"
                      required
                      rows={3}
                      placeholder="Describe the change in detail…"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
                    />
                    <button className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800">
                      Submit request
                    </button>
                  </form>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
