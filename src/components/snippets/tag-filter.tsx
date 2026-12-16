import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { dashboardHref } from "@/lib/dashboard-url";

type TagFilterProps = {
  tags: { name: string; count: number }[];
  /** The tag currently in the URL, if any. */
  activeTag?: string;
  /** The current search, kept when switching tags. */
  q?: string;
};

// Plain links, so it needs no client JavaScript. Clicking the active tag
// again removes the filter.
export function TagFilter({ tags, activeTag, q }: TagFilterProps) {
  if (tags.length === 0) return null;

  return (
    <nav aria-label="Filter by tag" className="flex flex-wrap gap-2">
      <Badge
        variant={activeTag ? "outline" : "default"}
        className="h-6 px-2.5"
        render={
          <Link href={dashboardHref({ q })} aria-current={activeTag ? undefined : "page"} />
        }
      >
        All
      </Badge>
      {tags.map(({ name, count }) => {
        const active = name === activeTag;
        return (
          <Badge
            key={name}
            variant={active ? "default" : "outline"}
            className="h-6 px-2.5"
            render={
              <Link
                href={dashboardHref({ q, tag: active ? undefined : name })}
                aria-current={active ? "page" : undefined}
              />
            }
          >
            {name}
            <span className="opacity-60">{count}</span>
          </Badge>
        );
      })}
    </nav>
  );
}
