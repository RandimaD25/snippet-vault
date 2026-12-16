import { GlobeIcon } from "lucide-react";
import Link from "next/link";

import { CodeBlock } from "@/components/snippets/code-block";
import { CopyButton } from "@/components/snippets/copy-button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Snippet } from "@/generated/prisma/client";
import { dashboardHref } from "@/lib/dashboard-url";
import { formatDate } from "@/lib/format";
import { languageLabel } from "@/lib/languages";

// How many lines of code a card shows. The detail page shows all of them.
const PREVIEW_LINES = 12;

type SnippetCardProps = {
  snippet: Pick<
    Snippet,
    "id" | "title" | "description" | "language" | "code" | "tags" | "isPublic" | "updatedAt"
  >;
};

export function SnippetCard({ snippet }: SnippetCardProps) {
  const lines = snippet.code.split(/\r?\n/);
  const preview = lines.slice(0, PREVIEW_LINES).join("\n");
  const hiddenLines = Math.max(0, lines.length - PREVIEW_LINES);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="truncate">
            <Link
              href={`/snippets/${snippet.id}`}
              className="underline-offset-4 hover:underline"
            >
              {snippet.title}
            </Link>
          </CardTitle>
          <div className="flex shrink-0 gap-1.5">
            {snippet.isPublic && (
              <Badge variant="outline" title="Anyone with the link can view it">
                <GlobeIcon />
                Public
              </Badge>
            )}
            <Badge variant="secondary">{languageLabel(snippet.language)}</Badge>
          </div>
        </div>
        {snippet.description && (
          <CardDescription className="line-clamp-2">
            {snippet.description}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent className="space-y-2">
        {/* The card highlights only a preview; Copy always copies the full code. */}
        <div className="relative">
          <CodeBlock code={preview} language={snippet.language} />
          <CopyButton
            text={snippet.code}
            className="absolute top-2 right-2 bg-background/90"
          />
        </div>
        {hiddenLines > 0 && (
          <Link
            href={`/snippets/${snippet.id}`}
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            +{hiddenLines} more {hiddenLines === 1 ? "line" : "lines"}
          </Link>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-2">
        {/* Each tag links to the dashboard filtered by that tag. */}
        {snippet.tags.map((tag) => (
          <Badge
            key={tag}
            variant="outline"
            render={<Link href={dashboardHref({ tag })} />}
          >
            {tag}
          </Badge>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">
          Updated {formatDate(snippet.updatedAt)}
        </span>
      </CardFooter>
    </Card>
  );
}
