import { jsonFetch } from "@/lib/services/lawyers/utilis";

type PublicServerFetchInit = RequestInit & {
  next?: { revalidate?: number; tags?: string[] };
};

const PROTECTED_PUBLIC_PREFIXES = [
  "/api/public/",
  "/api/reviews/public/",
  "/api/reviews/top/",
];

/**
 * Fetch a protected public endpoint from a Server Component or server action.
 * The API key is never read in the browser because this function rejects client
 * execution and the variable is not prefixed with NEXT_PUBLIC_.
 */
export async function serverPublicJsonFetch<T>(
  path: string,
  init?: PublicServerFetchInit
): Promise<T> {
  if (typeof window !== "undefined") {
    throw new Error("[public-api] Protected requests must run on the Next.js server.");
  }

  if (!PROTECTED_PUBLIC_PREFIXES.some((prefix) => path.startsWith(prefix))) {
    throw new Error(`[public-api] Unsupported protected endpoint: ${path}`);
  }

  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
  const apiKey = process.env.PUBLIC_API_SECRET_KEY;

  if (!base) {
    throw new Error("[public-api] NEXT_PUBLIC_API_BASE_URL is missing.");
  }
  if (!apiKey) {
    throw new Error("[public-api] PUBLIC_API_SECRET_KEY is missing.");
  }

  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  headers.set("X-API-KEY", apiKey);

  return jsonFetch<T>(`${base}${path}`, { ...init, headers });
}

/** Same protected fetch for existing server services that already build a full URL. */
export async function serverPublicJsonFetchUrl<T>(
  url: string,
  init?: PublicServerFetchInit
): Promise<T> {
  if (typeof window !== "undefined") {
    throw new Error("[public-api] Protected requests must run on the Next.js server.");
  }

  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
  if (!base) {
    throw new Error("[public-api] NEXT_PUBLIC_API_BASE_URL is missing.");
  }

  const expectedOrigin = new URL(base).origin;
  const target = new URL(url);
  if (
    target.origin !== expectedOrigin ||
    !PROTECTED_PUBLIC_PREFIXES.some((prefix) => target.pathname.startsWith(prefix))
  ) {
    throw new Error(`[public-api] Unsupported protected endpoint: ${url}`);
  }

  const apiKey = process.env.PUBLIC_API_SECRET_KEY;
  if (!apiKey) {
    throw new Error("[public-api] PUBLIC_API_SECRET_KEY is missing.");
  }

  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  headers.set("X-API-KEY", apiKey);

  return jsonFetch<T>(url, { ...init, headers });
}
