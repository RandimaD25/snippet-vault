import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { signInWithGitHub, signInWithGoogle } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth";
import { loginErrorSchema } from "@/lib/validations";

export const metadata: Metadata = {
  title: "Sign in · Snippet Vault",
};

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="flex flex-1 items-center justify-center px-6">
      {/* Sends already signed-in users straight to their dashboard. */}
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>

      <div className="w-full max-w-sm space-y-6 rounded-xl border p-8 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="text-sm text-muted-foreground">
            Use your Google or GitHub account to access your snippets.
          </p>
        </div>

        {/* The error code is in the URL, so it is read inside Suspense. */}
        <Suspense>
          <SignInError searchParams={searchParams} />
        </Suspense>

        <div className="space-y-3">
          <form action={signInWithGoogle}>
            <Button type="submit" size="lg" variant="outline" className="w-full">
              Sign in with Google
            </Button>
          </form>
          <form action={signInWithGitHub}>
            <Button type="submit" size="lg" className="w-full">
              Sign in with GitHub
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}

async function RedirectIfSignedIn() {
  const session = await getSession();
  if (session?.user) {
    redirect("/dashboard");
  }
  return null;
}

// Friendly text for the error codes Auth.js can add to the URL. The code
// itself is never shown, so a hand-edited URL can't put text on the page.
// A Map (not a plain object) so codes like "constructor" don't match
// built-in object properties.
const ERROR_MESSAGES = new Map([
  [
    "OAuthAccountNotLinked",
    "This email address already has an account with the other sign-in button. Please use that one.",
  ],
  ["AccessDenied", "Sign-in was cancelled or not allowed."],
]);
const DEFAULT_ERROR_MESSAGE = "Sign-in didn't work. Please try again.";

async function SignInError({ searchParams }: LoginPageProps) {
  const { error } = loginErrorSchema.parse(await searchParams);
  if (!error) return null;

  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/50 p-3 text-left text-sm text-destructive"
    >
      {ERROR_MESSAGES.get(error) ?? DEFAULT_ERROR_MESSAGE}
    </p>
  );
}
