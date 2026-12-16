"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  snippetIdSchema,
  snippetSchema,
  type SnippetFormState,
  type SnippetFormValues,
} from "@/lib/validations";

const SIGNED_OUT_MESSAGE = "You need to be signed in to do that.";
// Used both when the snippet is gone and when it belongs to someone else, so
// the answer never reveals which.
const NOT_FOUND_MESSAGE = "This snippet doesn't exist or was deleted.";

/** The signed-in user's id, from the session (never from the form). */
async function getUserId() {
  const session = await getSession();
  return session?.user?.id;
}

// FormData values can be strings, files or missing; the form only sends text.
function readSnippetForm(formData: FormData): SnippetFormValues {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    title: text("title"),
    language: text("language"),
    code: text("code"),
    tags: text("tags"),
    description: text("description"),
  };
}

export async function createSnippet(
  _previousState: SnippetFormState,
  formData: FormData,
): Promise<SnippetFormState> {
  // Always check the session first, and take the owner from it: never from
  // the form, which the browser controls.
  const userId = await getUserId();
  if (!userId) {
    return { message: SIGNED_OUT_MESSAGE };
  }

  const values = readSnippetForm(formData);
  const parsed = snippetSchema.safeParse(values);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  try {
    await db.snippet.create({ data: { ...parsed.data, userId } });
  } catch (error) {
    console.error("createSnippet failed", error);
    return {
      message: "Something went wrong while saving. Please try again.",
      values,
    };
  }

  // Outside the try block: redirect() works by throwing, so it must not be
  // caught above.
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

/**
 * Saves the edit form. The page binds `id` in advance
 * (`updateSnippet.bind(null, id)`), but a bound argument still comes from the
 * browser, so it is validated and checked against the owner like the rest.
 */
export async function updateSnippet(
  id: string,
  _previousState: SnippetFormState,
  formData: FormData,
): Promise<SnippetFormState> {
  const userId = await getUserId();
  if (!userId) {
    return { message: SIGNED_OUT_MESSAGE };
  }

  const values = readSnippetForm(formData);
  const parsedId = snippetIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { message: NOT_FOUND_MESSAGE, values };
  }

  const parsed = snippetSchema.safeParse(values);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  let updatedCount: number;
  try {
    // updateMany lets us filter by owner as well as id, so the ownership
    // check and the update happen in one query. It changes 0 or 1 rows.
    const result = await db.snippet.updateMany({
      where: { id: parsedId.data, userId },
      data: parsed.data,
    });
    updatedCount = result.count;
  } catch (error) {
    console.error("updateSnippet failed", error);
    return {
      message: "Something went wrong while saving. Please try again.",
      values,
    };
  }

  if (updatedCount === 0) {
    return { message: NOT_FOUND_MESSAGE, values };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/snippets/${parsedId.data}`);
  redirect(`/snippets/${parsedId.data}`);
}

export type TogglePublicResult = { message?: string };

/**
 * Makes a snippet public (anyone with the /s/[id] link can view it) or
 * private again. Takes the new value rather than flipping the current one,
 * so a double-click can't undo itself. `id` is bound by the page.
 */
export async function togglePublic(
  id: string,
  isPublic: boolean,
): Promise<TogglePublicResult> {
  const userId = await getUserId();
  if (!userId) {
    return { message: SIGNED_OUT_MESSAGE };
  }

  const parsedId = snippetIdSchema.safeParse(id);
  const parsedValue = z.boolean().safeParse(isPublic);
  if (!parsedId.success || !parsedValue.success) {
    return { message: NOT_FOUND_MESSAGE };
  }

  let updatedCount: number;
  try {
    // Only changes the snippet if the signed-in user owns it.
    const result = await db.snippet.updateMany({
      where: { id: parsedId.data, userId },
      data: { isPublic: parsedValue.data },
    });
    updatedCount = result.count;
  } catch (error) {
    console.error("togglePublic failed", error);
    return { message: "Something went wrong. Please try again." };
  }

  if (updatedCount === 0) {
    return { message: NOT_FOUND_MESSAGE };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/snippets/${parsedId.data}`);
  revalidatePath(`/s/${parsedId.data}`);
  return {};
}

export type DeleteSnippetState = { message?: string };

/**
 * Deletes a snippet after the user confirms. `id` is bound by the page.
 * (useActionState also passes the previous state, which isn't needed here.)
 */
export async function deleteSnippet(id: string): Promise<DeleteSnippetState> {
  const userId = await getUserId();
  if (!userId) {
    return { message: SIGNED_OUT_MESSAGE };
  }

  const parsedId = snippetIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { message: NOT_FOUND_MESSAGE };
  }

  let deletedCount: number;
  try {
    // Same idea as updateSnippet: only deletes when the user owns it.
    const result = await db.snippet.deleteMany({
      where: { id: parsedId.data, userId },
    });
    deletedCount = result.count;
  } catch (error) {
    console.error("deleteSnippet failed", error);
    return { message: "Something went wrong while deleting. Please try again." };
  }

  if (deletedCount === 0) {
    return { message: NOT_FOUND_MESSAGE };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/snippets/${parsedId.data}`);
  redirect("/dashboard");
}
