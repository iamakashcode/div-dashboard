import { requireRole } from "@/lib/auth-helpers";
import { DashboardShell } from "@/components/dashboard-shell";

const nav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/clients/new", label: "Add client" },
  { href: "/admin/tasks", label: "Tasks" },
  { href: "/admin/quotations", label: "Quotations" },
  { href: "/admin/change-requests", label: "Change requests" },
  { href: "/admin/renewals", label: "Renewals" },
  { href: "/admin/queries", label: "Queries" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("ADMIN");
  return (
    <DashboardShell brand="Agency Admin" nav={nav} user={user}>
      {children}
    </DashboardShell>
  );
}
