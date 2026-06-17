import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { homeForRole } from "@/auth.config";

export default async function Home() {
  const session = await auth();
  if (session?.user) redirect(homeForRole(session.user.role));
  redirect("/login");
}
