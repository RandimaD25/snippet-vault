import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";

import { db } from "@/lib/db";

// Auth.js config. The providers read their keys from the environment:
// GitHub uses AUTH_GITHUB_ID / AUTH_GITHUB_SECRET, Google uses
// AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET, and Auth.js itself reads AUTH_SECRET.
//
// Each sign-in method is its own account, even with the same email address.
// Auth.js could merge them (allowDangerousEmailAccountLinking), but GitHub
// doesn't always verify emails, so someone could claim another person's
// address there and take over their Google sign-in. Instead, the login page
// explains which button to use (the OAuthAccountNotLinked error).
export const { handlers, auth, signIn, signOut } = NextAuth({
  // With an adapter, sessions are stored in the database (the Session table)
  // and the browser cookie only holds a random session token.
  adapter: PrismaAdapter(db),
  providers: [GitHub, Google],
  pages: {
    signIn: "/login",
    // Sign-in problems come back to the login page as /login?error=<code>.
    error: "/login",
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
