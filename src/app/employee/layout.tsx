import { requireRole } from "@/lib/auth-helpers";
import { DashboardShell } from "@/components/dashboard-shell";

const nav = [{ href: "/employee", label: "My tasks" }];

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("EMPLOYEE");
  return (
    <DashboardShell brand="Team Portal" nav={nav} user={user}>
      {children}
    </DashboardShell>
  );
}
