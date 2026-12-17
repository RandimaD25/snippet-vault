import { Skeleton } from "@/components/ui/skeleton";

// Placeholders shown while a page's data loads (the Suspense fallbacks).
// They roughly match the real layout, so the page doesn't jump when the
// content arrives. Screen readers hear "Loading…" instead of empty boxes.

function LoadingLabel() {
  return <span className="sr-only">Loading…</span>;
}

/** The dashboard: search box, tag row and a grid of cards. */
export function SnippetListSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <LoadingLabel />
      <div className="space-y-3">
        <Skeleton className="h-8 w-full sm:max-w-sm" />
        <div className="flex gap-2">
          {["w-12", "w-16", "w-14", "w-10"].map((width) => (
            <Skeleton key={width} className={`h-6 rounded-full ${width}`} />
          ))}
        </div>
      </div>
      <Skeleton className="h-4 w-24" />
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((card) => (
          <div key={card} className="space-y-4 rounded-xl border p-4">
            <div className="flex justify-between gap-4">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-5 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** The detail and public pages: title, badges and a code block. */
export function SnippetDetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <LoadingLabel />
      <div className="space-y-3">
        <Skeleton className="h-8 w-2/3" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

/** The new and edit forms. */
export function SnippetFormSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <LoadingLabel />
      {/* Title, language, code (tall), tags. */}
      {["h-8", "h-8", "h-64", "h-8"].map((height, field) => (
        <div key={field} className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className={`w-full ${height}`} />
        </div>
      ))}
    </div>
  );
}
