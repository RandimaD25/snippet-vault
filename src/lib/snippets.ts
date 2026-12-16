import { notFound } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { snippetIdSchema } from "@/lib/validations";

// Data access for snippets. Each function looks up the signed-in user itself,
// so callers can't ask for someone else's snippets by passing a different id.

/** The signed-in user's snippets, most recently updated first. */
export async function getMySnippets() {
  const user = await requireUser();

  return db.snippet.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  });
}

/**
 * One of the signed-in user's snippets. Shows the 404 page if the id is
 * malformed, the snippet doesn't exist or it belongs to someone else: all
 * three look the same, so the page never reveals that a snippet exists.
 */
export async function getMySnippet(id: string) {
  const user = await requireUser();

  const parsedId = snippetIdSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const snippet = await db.snippet.findFirst({
    where: { id: parsedId.data, userId: user.id },
  });
  if (!snippet) {
    notFound();
  }
  return snippet;
}
