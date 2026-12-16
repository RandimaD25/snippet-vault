import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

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
