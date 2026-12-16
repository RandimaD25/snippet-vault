const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

/** A short, readable date such as "Dec 16, 2026". */
export function formatDate(date: Date): string {
  return dateFormat.format(date);
}
