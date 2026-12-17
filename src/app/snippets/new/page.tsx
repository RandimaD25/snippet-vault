import type { Metadata } from "next";
import { Suspense } from "react";

import { createSnippet } from "@/actions/snippets";
import { SnippetForm } from "@/components/snippets/snippet-form";
import { SnippetFormSkeleton } from "@/components/snippets/skeletons";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "New snippet · Snippet Vault",
};

export default function NewSnippetPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">New snippet</h1>
      <Suspense fallback={<SnippetFormSkeleton />}>
        <NewSnippet />
      </Suspense>
    </main>
  );
}

// Only signed-in users see the form; others are sent to /login.
async function NewSnippet() {
  await requireUser();
  return <SnippetForm action={createSnippet} />;
}
