import { ArrowLeftIcon, PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { deleteSnippet, togglePublic } from "@/actions/snippets";
import { CodeBlock } from "@/components/snippets/code-block";
import { CopyButton } from "@/components/snippets/copy-button";
import { DeleteSnippetButton } from "@/components/snippets/delete-snippet-button";
import { SharePanel } from "@/components/snippets/share-panel";
import { SnippetDetailSkeleton } from "@/components/snippets/skeletons";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { dashboardHref } from "@/lib/dashboard-url";
import { formatDate } from "@/lib/format";
import { languageLabel } from "@/lib/languages";
import { getMySnippet } from "@/lib/snippets";
import { getBaseUrl } from "@/lib/url";

export const metadata: Metadata = {
  title: "Snippet · Snippet Vault",
};

type SnippetPageProps = {
  params: Promise<{ id: string }>;
};

export default function SnippetPage({ params }: SnippetPageProps) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <Link
        href="/dashboard"
        className={buttonVariants({ variant: "ghost", size: "sm", className: "mb-4 -ml-2.5" })}
      >
        <ArrowLeftIcon />
        All snippets
      </Link>

      {/* The id is only known per request, so it is read inside Suspense. */}
      <Suspense fallback={<SnippetDetailSkeleton />}>
        <SnippetDetail params={params} />
      </Suspense>
    </main>
  );
}

// getMySnippet() sends visitors who aren't signed in to /login, and shows the
// 404 page for snippets that don't exist or belong to someone else.
async function SnippetDetail({ params }: SnippetPageProps) {
  const { id } = await params;
  const snippet = await getMySnippet(id);
  const shareUrl = `${await getBaseUrl()}/s/${snippet.id}`;

  return (
    <article className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight wrap-break-word">
              {snippet.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{languageLabel(snippet.language)}</Badge>
              {snippet.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  render={<Link href={dashboardHref({ tag })} />}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 gap-2">
            <Link
              href={`/snippets/${snippet.id}/edit`}
              className={buttonVariants({ variant: "outline" })}
            >
              <PencilIcon />
              Edit
            </Link>
            <DeleteSnippetButton
              action={deleteSnippet.bind(null, snippet.id)}
              title={snippet.title}
            />
          </div>
        </div>

        {snippet.description && (
          <p className="whitespace-pre-line text-muted-foreground">{snippet.description}</p>
        )}
      </header>

      <SharePanel
        isPublic={snippet.isPublic}
        shareUrl={shareUrl}
        action={togglePublic.bind(null, snippet.id)}
      />

      <div className="relative">
        <CodeBlock code={snippet.code} language={snippet.language} className="text-sm" />
        <CopyButton
          text={snippet.code}
          className="absolute top-2 right-2 bg-background/90"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Created {formatDate(snippet.createdAt)} · Updated {formatDate(snippet.updatedAt)}
      </p>
    </article>
  );
}
