"use client";

import { Loader2Icon, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition, type ChangeEvent, type FormEvent } from "react";

import { Input } from "@/components/ui/input";
import { dashboardHref } from "@/lib/dashboard-url";
import { SEARCH_MAX } from "@/lib/validations";

// Wait this long after the last keystroke before searching, so typing
// "debounce" runs one search instead of eight.
const DEBOUNCE_MS = 300;

type SearchInputProps = {
  /** The current `?q=` value from the URL. */
  defaultQuery?: string;
  /** The current `?tag=` value, kept when the search changes. */
  tag?: string;
};

// Client Component: searches as you type by updating the URL. The server
// reads the URL and renders the matching snippets.
export function SearchInput({ defaultQuery = "", tag }: SearchInputProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // When the URL changes some other way (the back button, a tag link, "Clear
  // search"), show the new query. Skipped while the user is typing in the box,
  // so a search finishing never overwrites what they're in the middle of.
  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement !== input) {
      input.value = defaultQuery;
    }
  }, [defaultQuery]);

  // Cancel a pending search if the user leaves the page.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  function search(query: string) {
    clearTimeout(timerRef.current);
    // replace, not push: each keystroke shouldn't add a back-button step.
    // The transition keeps the current results visible until the new ones arrive.
    startTransition(() => {
      router.replace(dashboardHref({ q: query.trim(), tag }));
    });
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const query = event.target.value;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => search(query), DEBOUNCE_MS);
  }

  // Enter searches straight away.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    search(inputRef.current?.value ?? "");
  }

  return (
    // Without JavaScript the form still works as a normal GET form.
    <form
      role="search"
      action="/dashboard"
      onSubmit={handleSubmit}
      className="relative w-full sm:max-w-sm"
    >
      {pending ? (
        <Loader2Icon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
      ) : (
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      )}
      <Input
        ref={inputRef}
        type="search"
        name="q"
        defaultValue={defaultQuery}
        maxLength={SEARCH_MAX}
        placeholder="Search title, description or code"
        aria-label="Search snippets"
        autoComplete="off"
        spellCheck={false}
        onChange={handleChange}
        className="pl-8"
      />
      {tag && <input type="hidden" name="tag" value={tag} />}
    </form>
  );
}
