import { prisma } from "@/lib/prisma";
import { PageHeader, Card, Badge, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { createTask } from "@/app/admin/actions";

const input =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none";

const statusColor = { TODO: "gray", IN_PROGRESS: "yellow", DONE: "green" } as const;
const prioColor = { LOW: "gray", MEDIUM: "blue", HIGH: "yellow", URGENT: "red" } as const;

export default async function AdminTasksPage() {
  const [tasks, employees, projects] = await Promise.all([
    prisma.task.findMany({
      orderBy: { createdAt: "desc" },
      include: { assignee: true, project: { include: { client: true } } },
    }),
    prisma.user.findMany({ where: { role: "EMPLOYEE" }, orderBy: { name: "asc" } }),
    prisma.project.findMany({ include: { client: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader title="Tasks" subtitle="Assign and track work across the team" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <h3 className="mb-3 text-sm font-semibold text-gray-900">Assign a task</h3>
          <form action={createTask} className="space-y-3">
            <input name="title" required placeholder="Task title" className={input} />
            <textarea name="description" placeholder="Details" rows={3} className={input} />
            <select name="assigneeId" className={input} defaultValue="">
              <option value="">— Unassigned —</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
            <select name="projectId" className={input} defaultValue="">
              <option value="">— No project —</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.client.companyName} — {p.name}
                </option>
              ))}
            </select>
            <div className="flex gap-3">
              <select name="priority" className={input} defaultValue="MEDIUM">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
              <input name="dueDate" type="date" className={input} />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-gray-900 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
            >
              Create task
            </button>
            {employees.length === 0 && (
              <p className="text-xs text-amber-600">
                Tip: seed or create EMPLOYEE users to assign tasks to them.
              </p>
            )}
          </form>
        </Card>

        <div className="lg:col-span-2">
          {tasks.length === 0 ? (
            <EmptyState message="No tasks yet." />
          ) : (
            <Card className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-gray-500">
                    <th className="px-5 py-3 font-medium">Task</th>
                    <th className="px-5 py-3 font-medium">Assignee</th>
                    <th className="px-5 py-3 font-medium">Priority</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Due</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((t) => (
                    <tr key={t.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-5 py-3">
                        <p className="font-medium text-gray-900">{t.title}</p>
                        {t.project && (
                          <p className="text-xs text-gray-400">
                            {t.project.client.companyName} — {t.project.name}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3 text-gray-600">{t.assignee?.name ?? "—"}</td>
                      <td className="px-5 py-3">
                        <Badge color={prioColor[t.priority]}>{t.priority}</Badge>
                      </td>
                      <td className="px-5 py-3">
                        <Badge color={statusColor[t.status]}>{t.status.replace("_", " ")}</Badge>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{formatDate(t.dueDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
