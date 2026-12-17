import Link from "next/link";
import { Suspense } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-semibold tracking-tight">
          Snippet Vault
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {/* The user menu reads the session at request time. The boundary lets
              the rest of the page render (and be prerendered) without waiting. */}
          <Suspense fallback={<div className="size-8 rounded-full bg-muted" />}>
            <UserMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
