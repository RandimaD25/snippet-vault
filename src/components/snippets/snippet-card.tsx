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

type SnippetCardProps = {
  snippet: Pick<
    Snippet,
    "title" | "description" | "language" | "code" | "tags" | "updatedAt"
  >;
};

export function SnippetCard({ snippet }: SnippetCardProps) {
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

      <CardContent>
        {/* Plain text for now: React escapes it, so code is never run as
            HTML. Syntax highlighting arrives in milestone 4. */}
        <pre className="max-h-40 overflow-hidden rounded-lg bg-muted p-3 font-mono text-xs leading-relaxed">
          <code>{snippet.code}</code>
        </pre>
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
