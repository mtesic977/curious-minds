import PostgresAdapter from "@auth/pg-adapter";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { getDatabasePool } from "@/lib/database";
import { isAdminSession } from "@/features/admin/authorization";

export const authEnabled = Boolean(
  process.env.DATABASE_URL &&
  process.env.AUTH_GITHUB_ID &&
  process.env.AUTH_GITHUB_SECRET,
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: process.env.DATABASE_URL ? PostgresAdapter(getDatabasePool()) : undefined,
  providers: authEnabled
    ? [
        GitHub({
          clientId: process.env.AUTH_GITHUB_ID,
          clientSecret: process.env.AUTH_GITHUB_SECRET,
        }),
      ]
    : [],
  pages: {
    signIn: "/",
  },
  session: {
    strategy: process.env.DATABASE_URL ? "database" : "jwt",
  },
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  callbacks: {
    session({ session, user }) {
      return {
        expires: session.expires,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        },
        isAdmin: isAdminSession({ ...session, user }),
      };
    },
  },
});
