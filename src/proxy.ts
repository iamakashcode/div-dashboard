import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig, homeForRole } from "@/auth.config";

// Next.js 16 renamed the "middleware" convention to "proxy" (same behaviour).
const { auth } = NextAuth(authConfig);

const ROLE_PREFIX: Record<string, string> = {
  ADMIN: "/admin",
  EMPLOYEE: "/employee",
  CLIENT: "/client",
};

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;
  const path = nextUrl.pathname;

  const isProtected =
    path.startsWith("/admin") ||
    path.startsWith("/employee") ||
    path.startsWith("/client");
  const isAuthPage = path === "/login" || path === "/register";

  // Not logged in -> push to login (preserve intended destination)
  if (!session?.user) {
    if (isProtected) {
      const url = new URL("/login", nextUrl);
      url.searchParams.set("callbackUrl", path);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const role = session.user.role;
  const home = homeForRole(role);

  // Logged in but visiting an auth page -> send to their dashboard
  if (isAuthPage) {
    return NextResponse.redirect(new URL(home, nextUrl));
  }

  // Logged in but in the wrong role's area -> bounce to their own area
  if (isProtected) {
    const allowedPrefix = ROLE_PREFIX[role];
    if (!path.startsWith(allowedPrefix)) {
      return NextResponse.redirect(new URL(home, nextUrl));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
