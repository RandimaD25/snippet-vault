import { Button } from "@/components/ui/button";

// Temporary landing page for milestone 1. It proves Tailwind and shadcn/ui
// work; sign-in and the dashboard arrive in milestone 2.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Snippet Vault</h1>
      <p className="max-w-md text-lg text-muted-foreground">
        Save your code snippets, find them in seconds and copy them with one
        click.
      </p>
      <Button size="lg" disabled>
        Sign in with GitHub (coming soon)
      </Button>
    </main>
  );
}
