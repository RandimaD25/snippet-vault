import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CodeBlock } from "@/components/snippets/code-block";
import { CopyButton } from "@/components/snippets/copy-button";
import { SnippetDetailSkeleton } from "@/components/snippets/skeletons";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import { languageLabel } from "@/lib/languages";
import { getPublicSnippet } from "@/lib/snippets";

export const metadata: Metadata = {
  title: "Shared snippet · Snippet Vault",
  // Public links are "anyone with the link", not "anyone on Google".
  robots: { index: false, follow: false },
};

type SharedSnippetPageProps = {
  params: Promise<{ id: string }>;
};

// The public share page. Anyone can open it without signing in.
export default function SharedSnippetPage({ params }: SharedSnippetPageProps) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <Suspense fallback={<SnippetDetailSkeleton />}>
        <SharedSnippet params={params} />
      </Suspense>
    </main>
  );
}

// getPublicSnippet() shows the 404 page unless the snippet is public.
async function SharedSnippet({ params }: SharedSnippetPageProps) {
  const { id } = await params;
  const snippet = await getPublicSnippet(id);

  return (
    <article className="space-y-6">
      <header className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight wrap-break-word">
          {snippet.title}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{languageLabel(snippet.language)}</Badge>
          {snippet.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
        {snippet.description && (
          <p className="whitespace-pre-line text-muted-foreground">{snippet.description}</p>
        )}
      </header>

      <div className="relative">
        <CodeBlock code={snippet.code} language={snippet.language} className="text-sm" />
        <CopyButton
          text={snippet.code}
          className="absolute top-2 right-2 bg-background/90"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Updated {formatDate(snippet.updatedAt)} · Shared with{" "}
        <Link href="/" className="underline underline-offset-4 hover:text-foreground">
          Snippet Vault
        </Link>
      </p>
    </article>
  );
}
