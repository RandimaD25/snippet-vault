import { notFound } from "next/navigation";

import type { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { snippetIdSchema, type DashboardFilters } from "@/lib/validations";

// Data access for snippets. Each function looks up the signed-in user itself,
// so callers can't ask for someone else's snippets by passing a different id.

/**
 * Prisma turns `contains` into SQL `ILIKE '%text%'`, where "%" and "_" are
 * wildcards. Escaping them (and the escape character "\" itself) makes a
 * search for "100%" or "my_var" match that exact text, not almost everything.
 */
function escapeLikePattern(text: string): string {
  return text.replace(/[\\%_]/g, "\\$&");
}

/**
 * The signed-in user's snippets, most recently updated first.
 * `q` matches the title, description or code (ignoring case);
 * `tag` keeps only snippets with that tag.
 */
export async function getMySnippets({ q, tag }: Partial<DashboardFilters> = {}) {
  const user = await requireUser();

  const where: Prisma.SnippetWhereInput = { userId: user.id };
  if (tag) {
    where.tags = { has: tag };
  }
  if (q) {
    const text = escapeLikePattern(q);
    where.OR = [
      { title: { contains: text, mode: "insensitive" } },
      { description: { contains: text, mode: "insensitive" } },
      { code: { contains: text, mode: "insensitive" } },
    ];
  }

  return db.snippet.findMany({
    where,
    orderBy: { updatedAt: "desc" },
  });
}

/**
 * Every tag the signed-in user has used, with how many snippets carry it,
 * sorted by name. Also returns the total number of snippets, so the
 * dashboard can tell "no snippets yet" apart from "nothing matches".
 */
export async function getMyTags() {
  const user = await requireUser();

  // A personal library is small, so counting in JavaScript is simple and fast.
  const rows = await db.snippet.findMany({
    where: { userId: user.id },
    select: { tags: true },
  });

  const counts = new Map<string, number>();
  for (const { tags } of rows) {
    for (const tag of tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  const tags = [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return { snippetCount: rows.length, tags };
}

/**
 * A snippet for the public share page /s/[id]. Needs no login.
 * Shows the 404 page unless the snippet exists AND is public, so a private
 * snippet looks exactly like one that doesn't exist. Only the fields the page
 * displays are loaded: the owner's id never leaves the server.
 */
export async function getPublicSnippet(id: string) {
  const parsedId = snippetIdSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const snippet = await db.snippet.findFirst({
    where: { id: parsedId.data, isPublic: true },
    select: {
      title: true,
      description: true,
      language: true,
      code: true,
      tags: true,
      updatedAt: true,
    },
  });
  if (!snippet) {
    notFound();
  }
  return snippet;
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
