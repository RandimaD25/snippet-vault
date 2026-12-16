"use client";

import { ExternalLinkIcon } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";

import type { TogglePublicResult } from "@/actions/snippets";
import { CopyButton } from "@/components/snippets/copy-button";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type SharePanelProps = {
  isPublic: boolean;
  /** The full public link, such as "https://…/s/<id>". */
  shareUrl: string;
  /** togglePublic with the snippet's id already bound by the page. */
  action: (isPublic: boolean) => Promise<TogglePublicResult>;
};

// Client Component: the Public switch, and the link to share when it's on.
export function SharePanel({ isPublic, shareUrl, action }: SharePanelProps) {
  // Shows the new value straight away; React goes back to the real value
  // from the server when the action finishes (or fails).
  const [optimisticPublic, setOptimisticPublic] = useOptimistic(isPublic);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function handleChange(checked: boolean) {
    setError(undefined);
    startTransition(async () => {
      setOptimisticPublic(checked);
      const result = await action(checked);
      if (result.message) {
        setError(result.message);
      }
    });
  }

  return (
    <section className="space-y-3 rounded-lg border p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <Label htmlFor="public-switch">Public link</Label>
          <p className="text-sm text-muted-foreground">
            {optimisticPublic
              ? "Anyone with the link can view this snippet, without an account."
              : "Only you can see this snippet."}
          </p>
        </div>
        <Switch
          id="public-switch"
          checked={optimisticPublic}
          onCheckedChange={handleChange}
          disabled={pending}
        />
      </div>

      {optimisticPublic && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            readOnly
            value={shareUrl}
            aria-label="Share link"
            // Select the whole link on click, for copying by hand.
            onFocus={(event) => event.currentTarget.select()}
            className="font-mono text-xs"
          />
          <div className="flex shrink-0 gap-2">
            <CopyButton text={shareUrl} label="Copy link" className="h-8" />
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline" })}
            >
              <ExternalLinkIcon />
              Open
            </a>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
