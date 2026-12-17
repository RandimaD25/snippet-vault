// Dark mode without a library. The choice ("light", "dark" or "system") is
// saved in localStorage; "system" (the default) follows the OS setting.
// The page is dark when <html> has the "dark" class, which is what the
// shadcn colors and the Shiki dark theme in globals.css look for.

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = "theme";

/**
 * Runs inline in <head>, before the page is painted, so a dark-mode user
 * never sees a white flash. It must be plain browser JavaScript in a string,
 * because it runs before React loads. (See Next's "Preventing flash before
 * hydration" guide.)
 */
export const themeScript = `(function(){try{
var t=localStorage.getItem("${THEME_STORAGE_KEY}");
var dark=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);
document.documentElement.classList.toggle("dark",dark);
}catch(e){}})()`;
