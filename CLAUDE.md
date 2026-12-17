# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project overview

**Snippet Vault** is a personal library for code snippets: Docker commands, regexes, SQL queries, React hooks and similar reusable bits. Users can save snippets, find them in seconds, copy them with one click, and share one with a public link.

This is also a learning project. Keep the code simple, readable and idiomatic. Prefer clear, boring solutions over clever ones, and explain non-obvious decisions in short comments.

### Core user flow

1. Sign in with GitHub or Google.
2. Click **New snippet** and enter a title, language, code, tags and an optional description.
3. See all snippets on the dashboard, with syntax highlighting.
4. Search (for example "debounce") or filter by tag (for example `react`), then copy code with one click.
5. Mark a snippet **Public** and share its link. Anyone with the link can view it without an account.

## Tech stack

- **Framework:** Next.js (App Router) with TypeScript in strict mode
- **Styling:** Tailwind CSS and shadcn/ui components
- **Auth:** Auth.js (NextAuth v5) with the GitHub and Google providers and the Prisma adapter
- **Database:** PostgreSQL (local via Docker, or hosted on Neon or Supabase)
- **ORM:** Prisma
- **Validation:** Zod, used for every form and server action input
- **Syntax highlighting:** Shiki, rendered on the server
- **Package manager:** npm
- **Deployment target:** Vercel

Don't add new dependencies without a clear reason. If one is needed, say why in the response.

## Commands

```bash
npm run dev            # start the dev server at http://localhost:3000
npm run build          # production build (also type-checks)
npm run lint           # ESLint
npx prisma migrate dev # create and apply a migration after editing schema.prisma
npx prisma studio      # browse the database in the browser
npx prisma generate    # regenerate the Prisma client
```

Run `npm run lint` and `npm run build` before you say a task is done.

## Project structure

```
src/
  app/
    (auth)/login/          # sign-in page
    dashboard/             # list, search and filter the user's snippets
    snippets/new/          # create a snippet
    snippets/[id]/         # view a snippet (owner)
    snippets/[id]/edit/    # edit a snippet (owner)
    s/[id]/                # public share page, no login needed
    api/auth/[...nextauth]/# Auth.js route handler
  components/
    ui/                    # shadcn/ui primitives (generated, edit sparingly)
    snippets/              # SnippetCard, SnippetForm, CodeBlock, CopyButton, TagFilter...
  lib/
    auth.ts                # Auth.js config
    db.ts                  # Prisma client singleton
    validations.ts         # Zod schemas
    highlight.ts           # Shiki setup
  actions/
    snippets.ts            # server actions: create, update, delete, togglePublic
prisma/
  schema.prisma
```

## Data model

```prisma
model Snippet {
  id          String   @id @default(cuid())
  title       String
  description String?
  language    String          // e.g. "typescript", "sql", "bash"
  code        String
  tags        String[]        // lowercase, trimmed, no duplicates
  isPublic    Boolean  @default(false)
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
}
```

The `User`, `Account`, `Session` and `VerificationToken` models come from the Auth.js Prisma adapter.

## Conventions

- **Server Components by default.** Add `"use client"` only for interactive parts (copy button, search input, form state).
- **Server Actions for mutations** (create, update, delete, toggle public). Use Route Handlers only when an HTTP endpoint is required.
- **Validate all input with Zod** on the server, even if the client validates too.
- **Search and filter state lives in the URL** (`/dashboard?q=debounce&tag=react`) so results can be bookmarked and shared.
- **Normalize tags** to lowercase and trimmed before saving.
- Name components in PascalCase, files in kebab-case or matching the component, and keep each component focused on one job.
- Use the `@/` import alias for `src/`.
- Show loading states (`loading.tsx`), empty states ("No snippets yet") and friendly error messages.

## Security rules (always follow)

- **Every snippet query for the dashboard, edit or delete must be filtered by the signed-in user's `userId`** taken from the session. Never trust a `userId` sent from the client.
- Check the session at the start of every server action. Return an error if the user isn't signed in or doesn't own the snippet.
- The public page `/s/[id]` shows a snippet **only if `isPublic` is true**. Otherwise it returns `notFound()`, never a "private" message that would confirm the snippet exists.
- Never render user code as HTML. Display it through Shiki or as escaped text.
- Keep secrets in `.env.local` and never commit them. Keep `.env.example` up to date with the variable names (no values).

## Environment variables

```
DATABASE_URL=   # Neon pooled connection (app runtime)
DIRECT_URL=     # Neon direct connection (Prisma CLI / migrations)
AUTH_SECRET=
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
```

## Build plan

Work through these milestones in order. Finish and verify each one before starting the next.

1. **Setup:** Next.js, TypeScript, Tailwind, shadcn/ui, ESLint, Prisma connected to Postgres.
2. **Auth:** GitHub sign-in and sign-out, protected `/dashboard` route, user menu in the header.
3. **Create and list:** snippet form with Zod validation, dashboard listing the user's snippets.
4. **Highlight and copy:** Shiki code blocks, one-click copy button with "Copied!" feedback.
5. **View, edit, delete:** snippet detail page, edit form, delete with confirmation.
6. **Search and filter:** search by title, description and code; filter by tag; state kept in the URL.
7. **Public sharing:** Public toggle, `/s/[id]` page, copy-link button.
8. **Polish:** empty, loading and error states, responsive layout, dark mode, deploy to Vercel.

## How to work in this repo

- Make small, focused changes. For anything that touches several files, outline the plan first.
- When a change affects the database schema, create a Prisma migration. Don't edit old migrations.
- If a requirement is unclear, ask instead of guessing.
- After finishing a milestone, summarize what changed and how to test it by hand.
