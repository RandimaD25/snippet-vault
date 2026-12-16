import { headers } from "next/headers";

/**
 * The site's address, such as "http://localhost:3000" or
 * "https://snippet-vault.vercel.app", worked out from the current request.
 * Used to show full share links. Vercel and most hosts set the
 * x-forwarded-* headers; locally the plain Host header is used.
 */
export async function getBaseUrl(): Promise<string> {
  const requestHeaders = await headers();
  // A proxy can send a list such as "https,http": the first entry is the client's.
  const first = (name: string) => requestHeaders.get(name)?.split(",")[0].trim();

  const host = first("x-forwarded-host") ?? first("host") ?? "localhost:3000";
  const protocol =
    first("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocol}://${host}`;
}
