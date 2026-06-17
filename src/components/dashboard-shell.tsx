import Link from "next/link";
import type { ReactNode } from "react";
import { SignOutButton } from "@/components/sign-out-button";

export type NavItem = { href: string; label: string };

export function DashboardShell({
  brand,
  nav,
  user,
  children,
}: {
  brand: string;
  nav: NavItem[];
  user: { name?: string | null; email?: string | null; role: string };
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="no-print flex w-60 flex-col bg-gray-900 px-4 py-6 text-white">
        <div className="px-2">
          <p className="text-lg font-bold">{brand}</p>
          <p className="text-xs text-gray-400">{user.role} portal</p>
        </div>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-4 border-t border-white/10 pt-4">
          <p className="px-3 text-sm font-medium">{user.name}</p>
          <p className="mb-2 px-3 text-xs text-gray-400">{user.email}</p>
          <SignOutButton />
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden p-8">{children}</main>
    </div>
  );
}
