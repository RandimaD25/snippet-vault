import type { Metadata } from "next";
import { Suspense } from "react";

import { updateSnippet } from "@/actions/snippets";
import { SnippetForm } from "@/components/snippets/snippet-form";
import { SnippetFormSkeleton } from "@/components/snippets/skeletons";
import type { Snippet } from "@/generated/prisma/client";
import { getMySnippet } from "@/lib/snippets";
import type { SnippetFormValues } from "@/lib/validations";

export const metadata: Metadata = {
  title: "Edit snippet · Snippet Vault",
};

type EditSnippetPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditSnippetPage({ params }: EditSnippetPageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Edit snippet</h1>
      <Suspense fallback={<SnippetFormSkeleton />}>
        <EditSnippet params={params} />
      </Suspense>
    </main>
  );
}

// Only the owner can load the form: getMySnippet() filters by the session's
// user and shows the 404 page otherwise. updateSnippet checks again on save.
async function EditSnippet({ params }: EditSnippetPageProps) {
  const { id } = await params;
  const snippet = await getMySnippet(id);

  return (
    <SnippetForm
      action={updateSnippet.bind(null, snippet.id)}
      defaultValues={toFormValues(snippet)}
      submitLabel="Save changes"
      cancelHref={`/snippets/${snippet.id}`}
    />
  );
}

// The form works with plain text, the same way it does when creating.
function toFormValues(snippet: Snippet): SnippetFormValues {
  return {
    title: snippet.title,
    language: snippet.language,
    code: snippet.code,
    tags: snippet.tags.join(", "),
    description: snippet.description ?? "",
  };
}
