"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

type CopyStatus = "idle" | "copied" | "error";

type CopyButtonProps = {
  text: string;
  /** The button text before copying, such as "Copy link". */
  label?: string;
  className?: string;
};

// Client Component: the clipboard is a browser API.
export function CopyButton({ text, label = "Copy", className }: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");

  // Go back to "Copy" two seconds after showing feedback.
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      // For example, the browser blocked clipboard access.
      setStatus("error");
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={copy}
        className={className}
      >
        {status === "copied" ? <CheckIcon /> : <CopyIcon />}
        {status === "copied" ? "Copied!" : status === "error" ? "Couldn't copy" : label}
      </Button>
      {/* Announces the result to screen reader users. */}
      <span aria-live="polite" className="sr-only">
        {status === "copied" ? "Copied to clipboard" : ""}
      </span>
    </>
  );
}
