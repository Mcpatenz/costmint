import { headers } from "next/headers";

/**
 * The public origin of the current request.
 *
 * NextAuth rewrites the request URL to `AUTH_URL`/`NEXTAUTH_URL` when that
 * variable is set, and falls back to `http://localhost:3000` when it is not.
 * Use the forwarded host headers instead, so redirects and email links point
 * at the URL the visitor actually used.
 */
export async function getRequestOrigin(): Promise<string> {
  const requestHeaders = await headers();
  const host = (
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host")
  )
    ?.split(",")[0]
    ?.trim();

  if (!host) {
    return process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  }

  const proto =
    requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    (host.startsWith("localhost") || host.startsWith("127.0.0.1")
      ? "http"
      : "https");

  return `${proto}://${host}`;
}
