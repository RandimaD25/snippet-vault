import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SearchInput } from "@/components/snippets/search-input";
import { SnippetCard } from "@/components/snippets/snippet-card";
import { SnippetListSkeleton } from "@/components/snippets/skeletons";
import { TagFilter } from "@/components/snippets/tag-filter";
import { buttonVariants } from "@/components/ui/button";
import { getMySnippets, getMyTags } from "@/lib/snippets";
import { dashboardFiltersSchema, type DashboardFilters } from "@/lib/validations";

export const metadata: Metadata = {
  title: "Dashboard · Snippet Vault",
};

type DashboardPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function DashboardPage({ searchParams }: DashboardPageProps) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Your snippets</h1>
        <Link href="/snippets/new" className={buttonVariants()}>
          New snippet
        </Link>
      </div>

      <Suspense fallback={<SnippetListSkeleton />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

// Reads the URL, the session and the database, so it streams in behind the
// Suspense boundary above. Visitors who aren't signed in are sent to /login.
async function Dashboard({ searchParams }: DashboardPageProps) {
  // The search and tag filter live in the URL: /dashboard?q=debounce&tag=react
  const filters = dashboardFiltersSchema.parse(await searchParams);
  const [snippets, { snippetCount, tags }] = await Promise.all([
    getMySnippets(filters),
    getMyTags(),
  ]);

  if (snippetCount === 0) {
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
    <div className="space-y-6">
      <div className="space-y-3">
        <SearchInput defaultQuery={filters.q} tag={filters.tag} />
        <TagFilter tags={tags} activeTag={filters.tag} q={filters.q} />
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {describeResults(snippets.length, filters)}
      </p>

      {snippets.length === 0 ? (
        <div className="space-y-4 rounded-xl border-2 p-12 text-center">
          <p className="text-muted-foreground">No snippets match your search.</p>
          <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
            Clear search and filters
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {snippets.map((snippet) => (
            <SnippetCard key={snippet.id} snippet={snippet} />
          ))}
        </div>
      )}
    </div>
  );
}

// For example: "2 snippets matching “debounce” tagged react".
function describeResults(count: number, { q, tag }: DashboardFilters): string {
  let text = `${count} ${count === 1 ? "snippet" : "snippets"}`;
  if (q) text += ` matching “${q}”`;
  if (tag) text += ` tagged ${tag}`;
  return text;
}
