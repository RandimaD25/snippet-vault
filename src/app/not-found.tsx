import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Not found · Snippet Vault",
};

// Shown for every notFound() and unknown URL. The text is deliberately the
// same for a snippet that doesn't exist and one that is private or belongs
// to someone else, so it never confirms that a snippet exists.
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <p className="text-sm font-medium text-muted-foreground">404</p>
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="max-w-md text-muted-foreground">
        There&apos;s nothing here. The link may be wrong or out of date.
      </p>
      <div className="flex gap-3">
        <Link href="/" className={buttonVariants()}>
          Go home
        </Link>
        <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
          Your snippets
        </Link>
      </div>
    </main>
  );
}
