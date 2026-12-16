"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  snippetSchema,
  type SnippetFormState,
  type SnippetFormValues,
} from "@/lib/validations";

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
  const session = await getSession();
  const userId = session?.user?.id;
  if (!userId) {
    return { message: "You need to be signed in to save snippets." };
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
  redirect("/dashboard");
}
