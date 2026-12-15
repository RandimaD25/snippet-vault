import type { Metadata } from "next";
import { Suspense } from "react";

import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard · Snippet Vault",
};

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <Dashboard />
      </Suspense>
    </main>
  );
}

// Reads the session, so it streams in behind the Suspense boundary above.
// requireUser() redirects visitors who aren't signed in to /login.
async function Dashboard() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        Welcome{user.name ? `, ${user.name}` : ""}
      </h1>

      {/* Snippets arrive in milestone 3. */}
      <div className="rounded-xl border-2 p-12 text-center text-muted-foreground">
        No snippets yet.
      </div>
    </div>
  );
}
