import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const SLUG = "[a-z0-9]+(?:-[a-z0-9]+)*";

const uuidExpression = new RegExp(`^${UUID}$`, "i");
const slugExpression = new RegExp(`^${SLUG}$`, "i");

/**
 * Explicit route allowlist. This is deliberately not a generic backend proxy.
 * Every browser-accessible public path is mapped to one fixed Django endpoint.
 */
function resolveUpstreamPath(path: string, method: string): string | null {
  if (method === "GET") {
    if (path === "public/lawyers") return "/api/public/lawyers";
    if (path === "public/lawyers/new") return "/api/public/lawyers/new/";
    if (path === "public/taxonomy") return "/api/public/taxonomy";

    if (path === "public/locations/regions") return "/api/public/locations/regions/";
    if (path === "public/locations/cities") return "/api/public/locations/cities/";
    if (path === "public/locations/search-options") return "/api/public/locations/search-options/";
    if (path === "public/locations/regions-seo") return "/api/public/locations/regions-seo/";
    if (path === "reviews/public") return "/api/reviews/public/";
    if (path === "reviews/top/global") return "/api/reviews/top/global/";
    if (path === "reviews/top/city") return "/api/reviews/top/city/";

    const segments = path.split("/");
    if (
      segments.length === 4 &&
      segments[0] === "public" &&
      segments[1] === "lawyers" &&
      segments[2] === "slug" &&
      slugExpression.test(segments[3])
    ) {
      return `/api/public/lawyers/slug/${segments[3]}/`;
    }

    if (
      segments.length === 4 &&
      segments[0] === "public" &&
      segments[1] === "lawyers" &&
      uuidExpression.test(segments[2]) &&
      segments[3] === "availability"
    ) {
      return `/api/public/lawyers/${segments[2]}/availability/`;
    }

    if (
      segments.length === 3 &&
      segments[0] === "public" &&
      segments[1] === "lawyers" &&
      uuidExpression.test(segments[2])
    ) {
      return `/api/public/lawyers/${segments[2]}/`;
    }

    if (
      segments.length === 4 &&
      segments[0] === "public" &&
      segments[1] === "offerings" &&
      uuidExpression.test(segments[2]) &&
      segments[3] === "offering-types"
    ) {
      return `/api/public/offerings/${segments[2]}/offering-types/`;
    }

    if (
      segments.length === 5 &&
      segments[0] === "public" &&
      segments[1] === "locations" &&
      segments[2] === "regions" &&
      slugExpression.test(segments[3]) &&
      segments[4] === "cities"
    ) {
      return `/api/public/locations/regions/${segments[3]}/cities/`;
    }
  }

  if (method === "POST") {
    const segments = path.split("/");
    if (
      segments.length === 4 &&
      segments[0] === "public" &&
      segments[1] === "lawyers" &&
      uuidExpression.test(segments[2]) &&
      ["track-phone", "track-view", "contact"].includes(segments[3])
    ) {
      return `/api/public/lawyers/${segments[2]}/${segments[3]}/`;
    }
  }

  return null;
}

function requestHeaders(request: NextRequest, apiKey: string): Headers {
  const headers = new Headers();
  for (const name of [
    "accept",
    "accept-language",
    "authorization",
    "content-type",
    "cookie",
    "user-agent",
    "x-forwarded-for",
  ]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("X-API-KEY", apiKey);
  return headers;
}

function responseHeaders(upstream: Response): Headers {
  const headers = new Headers();
  for (const name of ["cache-control", "content-type", "etag", "last-modified", "vary"]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }

  const extendedHeaders = upstream.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const cookies = extendedHeaders.getSetCookie?.() ?? [];
  if (cookies.length > 0) {
    cookies.forEach((cookie) => headers.append("set-cookie", cookie));
  } else {
    const cookie = upstream.headers.get("set-cookie");
    if (cookie) headers.append("set-cookie", cookie);
  }

  return headers;
}

async function proxy(request: NextRequest, context: RouteContext) {
  const { path: segments } = await context.params;
  const path = segments.join("/");
  const upstreamPath = resolveUpstreamPath(path, request.method);

  if (!upstreamPath) {
    return NextResponse.json({ detail: "Unknown public API route." }, { status: 404 });
  }

  const apiKey = process.env.PUBLIC_API_SECRET_KEY;
  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
  if (!apiKey || !base) {
    return NextResponse.json({ detail: "Public API proxy is not configured." }, { status: 500 });
  }

  const upstreamUrl = new URL(`${base}${upstreamPath}`);
  upstreamUrl.search = request.nextUrl.search;

  const upstream = await fetch(upstreamUrl, {
    method: request.method,
    headers: requestHeaders(request, apiKey),
    body: request.method === "POST" ? await request.arrayBuffer() : undefined,
    cache: "no-store",
  });

  return new NextResponse(await upstream.arrayBuffer(), {
    status: upstream.status,
    headers: responseHeaders(upstream),
  });
}

export async function GET(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}
