import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { signInWithGitHub } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in · Snippet Vault",
};

export default function LoginPage() {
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
            Use your GitHub account to access your snippets.
          </p>
        </div>

        <form action={signInWithGitHub}>
          <Button type="submit" size="lg" className="w-full">
            Sign in with GitHub
          </Button>
        </form>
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
