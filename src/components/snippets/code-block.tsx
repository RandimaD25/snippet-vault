import { highlightCode } from "@/lib/highlight";
import { cn } from "@/lib/utils";

type CodeBlockProps = {
  code: string;
  language: string;
  className?: string;
};

// Server Component: highlights code with Shiki while the page renders, so the
// browser receives ready-made HTML and no highlighting library.
export async function CodeBlock({ code, language, className }: CodeBlockProps) {
  const html = await highlightCode(code, language);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border font-mono text-xs leading-relaxed",
        "[&_pre]:overflow-x-auto [&_pre]:p-3",
        className,
      )}
      // Safe: Shiki escapes the user's code and only adds its own <pre> and
      // <span> markup. Never pass unescaped user input here.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
