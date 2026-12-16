"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { LANGUAGES } from "@/lib/languages";
import {
  CODE_MAX,
  DESCRIPTION_MAX,
  TITLE_MAX,
  type SnippetFormState,
  type SnippetFormValues,
} from "@/lib/validations";

const initialState: SnippetFormState = {};

type SnippetFormProps = {
  /** The server action that saves the form: createSnippet, or a bound updateSnippet. */
  action: (state: SnippetFormState, formData: FormData) => Promise<SnippetFormState>;
  /** Starting values when editing an existing snippet. */
  defaultValues?: SnippetFormValues;
  submitLabel?: string;
  cancelHref?: string;
};

// Client Component: it shows the server's validation errors and a pending
// state while saving. Validation itself happens in the server action.
// The same form is used to create and to edit a snippet.
export function SnippetForm({
  action,
  defaultValues,
  submitLabel = "Save snippet",
  cancelHref = "/dashboard",
}: SnippetFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  // After a failed save, show what the user typed rather than the originals.
  const values = state.values ?? defaultValues;
  const errors = state.errors ?? {};

  return (
    <form action={formAction} className="space-y-6">
      {state.message && (
        <p role="alert" className="rounded-lg border border-destructive/50 p-3 text-sm text-destructive">
          {state.message}
        </p>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          required
          maxLength={TITLE_MAX}
          placeholder="Debounce hook"
          defaultValue={values?.title}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? "title-error" : undefined}
        />
        <FieldError id="title-error" messages={errors.title} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="language">Language</Label>
        <NativeSelect
          id="language"
          name="language"
          className="w-full sm:w-64"
          defaultValue={values?.language ?? "typescript"}
          aria-invalid={!!errors.language}
          aria-describedby={errors.language ? "language-error" : undefined}
        >
          {LANGUAGES.map((language) => (
            <NativeSelectOption key={language.value} value={language.value}>
              {language.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <FieldError id="language-error" messages={errors.language} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="code">Code</Label>
        <Textarea
          id="code"
          name="code"
          required
          maxLength={CODE_MAX}
          rows={12}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="font-mono text-sm"
          defaultValue={values?.code}
          aria-invalid={!!errors.code}
          aria-describedby={errors.code ? "code-error" : undefined}
        />
        <FieldError id="code-error" messages={errors.code} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <Input
          id="tags"
          name="tags"
          placeholder="react, hooks"
          defaultValue={values?.tags}
          aria-invalid={!!errors.tags}
          aria-describedby={errors.tags ? "tags-error" : "tags-hint"}
        />
        <p id="tags-hint" className="text-sm text-muted-foreground">
          Separate tags with commas.
        </p>
        <FieldError id="tags-error" messages={errors.tags} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">
          Description <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="description"
          name="description"
          rows={3}
          maxLength={DESCRIPTION_MAX}
          placeholder="What it does and when to use it"
          defaultValue={values?.description}
          aria-invalid={!!errors.description}
          aria-describedby={errors.description ? "description-error" : undefined}
        />
        <FieldError id="description-error" messages={errors.description} />
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </Button>
        <Link href={cancelHref} className={buttonVariants({ variant: "outline" })}>
          Cancel
        </Link>
      </div>
    </form>
  );
}

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {messages[0]}
    </p>
  );
}
