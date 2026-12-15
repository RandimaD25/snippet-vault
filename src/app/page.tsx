import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

// Static landing page. "Get started" goes to the dashboard, which sends
// visitors who aren't signed in to /login.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Snippet Vault</h1>
      <p className="max-w-md text-lg text-muted-foreground">
        Save your code snippets, find them in seconds and copy them with one
        click.
      </p>
      <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
        Get started
      </Link>
    </main>
  );
}
