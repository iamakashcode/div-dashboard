import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/generated/prisma";

/**
 * Edge-safe auth config (no database / Node APIs here).
 * Used by middleware and extended in auth.ts with the Credentials provider.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  providers: [], // real providers are added in auth.ts
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

/** Default landing route per role. */
export function homeForRole(role: string) {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "EMPLOYEE":
      return "/employee";
    default:
      return "/client";
  }
}
