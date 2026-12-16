/**
 * Builds a dashboard URL such as `/dashboard?q=debounce&tag=react`, leaving
 * out empty values. Used by both the search box and the tag links, so the
 * search and filter state always lives in the URL.
 */
export function dashboardHref({ q, tag }: { q?: string; tag?: string }): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (tag) params.set("tag", tag);
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}
