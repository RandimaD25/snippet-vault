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
import { languageLabel } from "@/lib/languages";

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

// How many lines of code a card shows. The detail page (milestone 5) shows all.
const PREVIEW_LINES = 12;

type SnippetCardProps = {
  snippet: Pick<
    Snippet,
    "title" | "description" | "language" | "code" | "tags" | "updatedAt"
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
          <CardTitle className="truncate">{snippet.title}</CardTitle>
          <Badge variant="secondary" className="shrink-0">
            {languageLabel(snippet.language)}
          </Badge>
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
          <p className="text-xs text-muted-foreground">
            +{hiddenLines} more {hiddenLines === 1 ? "line" : "lines"}
          </p>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-2">
        {snippet.tags.map((tag) => (
          <Badge key={tag} variant="outline">
            {tag}
          </Badge>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">
          Updated {dateFormat.format(snippet.updatedAt)}
        </span>
      </CardFooter>
    </Card>
  );
}
