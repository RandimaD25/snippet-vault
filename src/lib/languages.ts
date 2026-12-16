// Languages a snippet can be saved as. `value` is stored in the database and
// is also the language id Shiki uses for highlighting (milestone 4), so only
// add ids that Shiki supports: https://shiki.style/languages
export const LANGUAGES = [
  { value: "typescript", label: "TypeScript" },
  { value: "tsx", label: "TSX" },
  { value: "javascript", label: "JavaScript" },
  { value: "jsx", label: "JSX" },
  { value: "python", label: "Python" },
  { value: "bash", label: "Bash / Shell" },
  { value: "powershell", label: "PowerShell" },
  { value: "sql", label: "SQL" },
  { value: "json", label: "JSON" },
  { value: "yaml", label: "YAML" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "dockerfile", label: "Dockerfile" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "java", label: "Java" },
  { value: "csharp", label: "C#" },
  { value: "php", label: "PHP" },
  { value: "markdown", label: "Markdown" },
  { value: "regex", label: "Regex" },
  { value: "text", label: "Plain text" },
] as const;

export type Language = (typeof LANGUAGES)[number]["value"];

export const LANGUAGE_VALUES = LANGUAGES.map((l) => l.value) as [
  Language,
  ...Language[],
];

export function languageLabel(value: string): string {
  return LANGUAGES.find((l) => l.value === value)?.label ?? value;
}
