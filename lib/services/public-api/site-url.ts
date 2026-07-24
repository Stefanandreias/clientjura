/** Convert a protected Django public-API path into the same-origin Next route. */
export function toSitePublicApiUrl(upstreamPath: string): string {
  if (!upstreamPath.startsWith("/api/")) {
    throw new Error(`[public-api] Expected an /api path, received: ${upstreamPath}`);
  }

  return `/api/site/${upstreamPath.slice("/api/".length)}`;
}
