import { z } from "zod";

import { LANGUAGE_VALUES } from "@/lib/languages";

export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 500;
export const CODE_MAX = 20_000;
export const TAGS_MAX = 10;
export const TAG_MAX = 30;

/**
 * Turns the tags text box ("React, hooks , react") into a clean list:
 * trimmed, lowercased, without blanks or duplicates -> ["react", "hooks"].
 */
export function normalizeTags(input: string): string[] {
  const tags = input
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag.length > 0);
  return [...new Set(tags)];
}

/** Converts Windows ("\r\n") and old Mac ("\r") line breaks to "\n". */
export function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n?/g, "\n");
}

// Snippet ids arrive from the URL or the browser, so check their shape before
// querying. Prisma's `@default(cuid())` ids look like "cmj4k2…".
export const snippetIdSchema = z.cuid();

// Validates the snippet form. Every field arrives from FormData as a string.
export const snippetSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(TITLE_MAX, `Title must be ${TITLE_MAX} characters or fewer.`),

  language: z.enum(LANGUAGE_VALUES, "Choose a language from the list."),

  // Not trimmed: leading indentation and blank lines can matter in code.
  // Browsers submit textarea line breaks as "\r\n"; store plain "\n".
  code: z
    .string()
    .transform(normalizeLineEndings)
    .refine((code) => code.trim().length > 0, "Code is required.")
    .refine(
      (code) => code.length <= CODE_MAX,
      `Code must be ${CODE_MAX.toLocaleString("en-US")} characters or fewer.`,
    ),

  tags: z
    .string()
    .transform(normalizeTags)
    .pipe(
      z
        .array(
          z.string().max(TAG_MAX, `Each tag must be ${TAG_MAX} characters or fewer.`),
        )
        .max(TAGS_MAX, `Use at most ${TAGS_MAX} tags.`),
    ),

  // Optional: an empty text box is saved as null, not "".
  description: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX, `Description must be ${DESCRIPTION_MAX} characters or fewer.`)
    .transform((value) => (value === "" ? null : value)),
});

export type SnippetInput = z.infer<typeof snippetSchema>;

export const SEARCH_MAX = 100;

// One value from the URL: `?q=a&q=b` arrives as an array, so keep the first.
// Anyone can edit a URL, so bad values are dropped instead of failing.
const searchParam = (max: number) =>
  z.preprocess(
    (value) => (Array.isArray(value) ? value[0] : value),
    z
      .string()
      .catch("")
      .transform((text) => text.trim().slice(0, max) || undefined),
  );

/** Reads `/dashboard?q=debounce&tag=react`. Missing or empty values become undefined. */
export const dashboardFiltersSchema = z.object({
  q: searchParam(SEARCH_MAX),
  // Tags are stored in lowercase, so `?tag=React` also works.
  tag: searchParam(TAG_MAX).transform((tag) => tag?.toLowerCase()),
});

export type DashboardFilters = z.infer<typeof dashboardFiltersSchema>;

/** Reads `/login?error=<code>`, which Auth.js adds when a sign-in fails. */
export const loginErrorSchema = z.object({
  error: searchParam(50),
});

// The raw text of each form field (before validation), sent back so the form
// can be refilled when saving fails.
export type SnippetFormValues = Record<keyof z.input<typeof snippetSchema>, string>;

export type SnippetFormState = {
  errors?: Partial<Record<keyof SnippetFormValues, string[]>>;
  message?: string;
  values?: SnippetFormValues;
};
