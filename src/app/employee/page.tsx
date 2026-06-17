import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { PageHeader, Card, Badge, StatCard, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { updateTaskStatus } from "@/app/employee/actions";

const statusColor = { TODO: "gray", IN_PROGRESS: "yellow", DONE: "green" } as const;
const prioColor = { LOW: "gray", MEDIUM: "blue", HIGH: "yellow", URGENT: "red" } as const;

export default async function EmployeeDashboard() {
  const user = await requireRole("EMPLOYEE");

  const tasks = await prisma.task.findMany({
    where: { assigneeId: user.id },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    include: { project: { include: { client: true } } },
  });

  const open = tasks.filter((t) => t.status !== "DONE").length;
  const done = tasks.length - open;

  return (
    <div>
      <PageHeader title="My tasks" subtitle="Work assigned to you" />

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="Assigned" value={tasks.length} />
        <StatCard label="Open" value={open} />
        <StatCard label="Completed" value={done} />
      </div>

      {tasks.length === 0 ? (
        <EmptyState message="No tasks assigned to you yet." />
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <Card key={t.id} className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-gray-900">{t.title}</p>
                  <Badge color={prioColor[t.priority]}>{t.priority}</Badge>
                  <Badge color={statusColor[t.status]}>{t.status.replace("_", " ")}</Badge>
                </div>
                {t.description && <p className="mt-1 text-sm text-gray-600">{t.description}</p>}
                <p className="mt-1 text-xs text-gray-400">
                  {t.project ? `${t.project.client.companyName} — ${t.project.name} · ` : ""}
                  Due {formatDate(t.dueDate)}
                </p>
              </div>
              <form action={updateTaskStatus} className="flex shrink-0 gap-2">
                <input type="hidden" name="id" value={t.id} />
                <select
                  name="status"
                  defaultValue={t.status}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="TODO">To do</option>
                  <option value="IN_PROGRESS">In progress</option>
                  <option value="DONE">Done</option>
                </select>
                <button className="rounded-lg bg-gray-900 px-3 text-sm font-medium text-white hover:bg-gray-800">
                  Save
                </button>
              </form>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
