import { prisma } from "@/lib/prisma";
import { PageHeader, Card, Badge, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { updateChangeRequest } from "@/app/admin/actions";

// Always read fresh from the DB so status/assignee changes show immediately.
export const dynamic = "force-dynamic";

const crColor = {
  SUBMITTED: "blue",
  ACCEPTED: "purple",
  IN_PROGRESS: "yellow",
  COMPLETED: "green",
  REJECTED: "red",
} as const;

const input =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none";

export default async function AdminChangeRequestsPage() {
  const [requests, employees] = await Promise.all([
    prisma.changeRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: { project: { include: { client: true } }, assignee: true },
    }),
    prisma.user.findMany({ where: { role: "EMPLOYEE" }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader title="Change requests" subtitle="Changes requested by clients on their projects" />
      {requests.length === 0 ? (
        <EmptyState message="No change requests yet." />
      ) : (
        <div className="space-y-4">
          {requests.map((cr) => (
            <Card key={cr.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900">{cr.title}</p>
                  <p className="text-xs text-gray-500">
                    {cr.project.client.companyName} · {cr.project.name} · {formatDate(cr.createdAt)}
                  </p>
                  <p className="mt-2 text-sm text-gray-700">{cr.details}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge color={crColor[cr.status]}>{cr.status.replace("_", " ")}</Badge>
                  {cr.assignee && (
                    <span className="text-xs text-gray-500">→ {cr.assignee.name}</span>
                  )}
                </div>
              </div>

              {/* One form updates status + assignee + admin note together. */}
              <form
                action={updateChangeRequest}
                className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2"
              >
                <input type="hidden" name="id" value={cr.id} />
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-500">Status</label>
                  <select name="status" defaultValue={cr.status} className={input}>
                    <option value="SUBMITTED">Submitted</option>
                    <option value="ACCEPTED">Accepted</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-500">Assign to</label>
                  <select name="assigneeId" defaultValue={cr.assigneeId ?? ""} className={input}>
                    <option value="">— Unassigned —</option>
                    {employees.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-gray-500">
                    Admin note / response (visible to client)
                  </label>
                  <textarea
                    name="adminNote"
                    rows={2}
                    defaultValue={cr.adminNote ?? ""}
                    placeholder="e.g. Scheduled for this week, will share a preview by Friday."
                    className={input}
                  />
                </div>
                <div className="sm:col-span-2">
                  <button className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800">
                    Save changes
                  </button>
                  {employees.length === 0 && (
                    <span className="ml-3 text-xs text-amber-600">
                      No employees yet — create EMPLOYEE users to assign.
                    </span>
                  )}
                </div>
              </form>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
