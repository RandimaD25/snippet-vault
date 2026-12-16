"use client";

import { Trash2Icon } from "lucide-react";
import { useActionState } from "react";

import type { DeleteSnippetState } from "@/actions/snippets";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type DeleteSnippetButtonProps = {
  /** deleteSnippet with the snippet's id already bound by the page. */
  action: () => Promise<DeleteSnippetState>;
  title: string;
};

const initialState: DeleteSnippetState = {};

// Client Component: opens a confirmation dialog, and only the button inside it
// actually deletes. On success the server action redirects to the dashboard.
export function DeleteSnippetButton({ action, title }: DeleteSnippetButtonProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2Icon />
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this snippet?</AlertDialogTitle>
          <AlertDialogDescription>
            &ldquo;{title}&rdquo; will be deleted permanently. This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {state.message && (
          <p role="alert" className="text-sm text-destructive">
            {state.message}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <form action={formAction} className="flex flex-col">
            <AlertDialogAction type="submit" variant="destructive" disabled={pending}>
              {pending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
