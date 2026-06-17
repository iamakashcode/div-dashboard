import { requireRole } from "@/lib/auth-helpers";
import { DashboardShell } from "@/components/dashboard-shell";

const nav = [
  { href: "/client", label: "Overview" },
  { href: "/client/projects", label: "Projects" },
  { href: "/client/renewals", label: "Renewals & billing" },
  { href: "/client/queries", label: "Support" },
];

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("CLIENT");
  return (
    <DashboardShell brand="Client Portal" nav={nav} user={user}>
      {children}
    </DashboardShell>
  );
}
