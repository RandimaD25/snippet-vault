import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";

import { db } from "@/lib/db";

// Auth.js config. The GitHub provider reads AUTH_GITHUB_ID and
// AUTH_GITHUB_SECRET from the environment, and Auth.js reads AUTH_SECRET.
export const { handlers, auth, signIn, signOut } = NextAuth({
  // With an adapter, sessions are stored in the database (the Session table)
  // and the browser cookie only holds a random session token.
  adapter: PrismaAdapter(db),
  providers: [GitHub],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    // Expose the user's database id on `session.user.id`, so pages and
    // server actions can filter snippets by owner.
    session({ session, user }) {
      session.user.id = user.id;
      return session;
    },
  },
});

/**
 * Reads the current session. Use this instead of calling `auth()` directly.
 *
 * Auth.js generates random values before it reads the request's cookies.
 * With Cache Components, Next.js flags that during prerendering, because a
 * random value must never be baked into a page shared by everyone.
 * `await io()` tells Next.js that request-time work follows, so this part
 * waits for the request (it resolves immediately inside server actions).
 *
 * React's `cache()` remembers the result for the rest of one request, so a
 * page that loads several things for the user looks up the session only once.
 */
export const getSession = cache(async () => {
  await io();
  return auth();
});

/**
 * Returns the signed-in user, or redirects to /login if there is none.
 * Use it at the top of every protected page and server action.
 */
export async function requireUser() {
  const session = await getSession();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session.user;
}
