import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { Role } from "@/generated/prisma";

/** Get the session or redirect to login. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session.user;
}

/** Require a specific role; bounce to the user's own home otherwise. */
export async function requireRole(role: Role) {
  const user = await requireUser();
  if (user.role !== role) {
    redirect(
      user.role === "ADMIN" ? "/admin" : user.role === "EMPLOYEE" ? "/employee" : "/client",
    );
  }
  return user;
}
