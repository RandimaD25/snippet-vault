import {
  createHighlighter,
  createJavaScriptRegexEngine,
  type Highlighter,
} from "shiki";

import { LANGUAGES } from "@/lib/languages";
import { normalizeLineEndings } from "@/lib/validations";

// Shiki setup. Highlighting runs on the server only, so no Shiki code is sent
// to the browser.

const THEMES = { light: "github-light", dark: "github-dark" } as const;

// "text" isn't a grammar: Shiki treats it as plain, unhighlighted text.
const GRAMMARS = LANGUAGES.map((l) => l.value).filter((v) => v !== "text");

// Creating a highlighter loads grammars and themes, which is slow, so we
// create one the first time it's needed and reuse it for every request.
let highlighterPromise: Promise<Highlighter> | undefined;

function getHighlighter() {
  highlighterPromise ??= createHighlighter({
    themes: Object.values(THEMES),
    langs: GRAMMARS,
    // The JavaScript regex engine avoids loading WebAssembly, which keeps
    // things simple on serverless hosts like Vercel.
    engine: createJavaScriptRegexEngine(),
  });
  return highlighterPromise;
}

/**
 * Returns highlighted HTML for `code`. Shiki escapes the code itself, so the
 * result is safe to render even though the code is user input.
 * The HTML contains colors for both themes; CSS in globals.css switches to the
 * dark colors when the page is in dark mode.
 */
export async function highlightCode(code: string, language: string) {
  const highlighter = await getHighlighter();
  // Unknown ids (for example a language later removed from the list) fall
  // back to plain text instead of throwing.
  const lang = highlighter.getLoadedLanguages().includes(language)
    ? language
    : "text";

  // Snippets saved before line endings were normalized may contain "\r\n".
  return highlighter.codeToHtml(normalizeLineEndings(code), {
    lang,
    themes: THEMES,
  });
}
