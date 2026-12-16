import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SnippetCard } from "@/components/snippets/snippet-card";
import { buttonVariants } from "@/components/ui/button";
import { getMySnippets } from "@/lib/snippets";

export const metadata: Metadata = {
  title: "Dashboard · Snippet Vault",
};

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Your snippets</h1>
        <Link href="/snippets/new" className={buttonVariants()}>
          New snippet
        </Link>
      </div>

      <Suspense fallback={<p className="text-muted-foreground">Loading snippets…</p>}>
        <SnippetList />
      </Suspense>
    </main>
  );
}

// Reads the session and the database, so it streams in behind the Suspense
// boundary above. getMySnippets() sends visitors who aren't signed in to /login.
async function SnippetList() {
  const snippets = await getMySnippets();

  if (snippets.length === 0) {
    return (
      <div className="space-y-4 rounded-xl border-2 p-12 text-center">
        <p className="text-muted-foreground">No snippets yet.</p>
        <Link href="/snippets/new" className={buttonVariants({ variant: "outline" })}>
          Create your first snippet
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {snippets.map((snippet) => (
        <SnippetCard key={snippet.id} snippet={snippet} />
      ))}
    </div>
  );
}
