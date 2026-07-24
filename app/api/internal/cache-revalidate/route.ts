import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_TIMESTAMP_AGE_SECONDS = 5 * 60;

const EVENT_TAGS = {
  lawyer_changed: [
    "public-lawyers",
    "filtered-lawyers",
    "lawyer-filters",
    "public-cities",
    "public-lawyers-new",
    "public-lawyer-profile",
    "top-lawyers-global",
    "top-lawyers-city",
    "top-city-lawyers",
    "public-location-search-options",
    "public-regions-seo",
  ],
  reviews_changed: [
    "public-lawyers",
    "filtered-lawyers",
    "lawyer-filters",
    "public-lawyers-new",
    "public-lawyer-profile",
    "public-reviews",
  ],
  review_rankings_changed: [
    "top-lawyers-global",
    "top-lawyers-city",
    "top-city-lawyers",
  ],
  taxonomy_changed: [
    "public-taxonomy",
    "taxonomy",
    "public-lawyers",
    "filtered-lawyers",
    "lawyer-filters",
    "public-lawyers-new",
    "public-lawyer-profile",
  ],
  location_registry_changed: [
    "public-locations",
    "public-cities",
    "public-location-search-options",
    "public-regions-seo",
    "public-lawyers",
    "filtered-lawyers",
    "lawyer-filters",
    "public-lawyers-new",
    "public-lawyer-profile",
    "top-lawyers-global",
    "top-lawyers-city",
    "top-city-lawyers",
  ],
  article_changed: [
    "home-articles",
    "featured-articles",
    "rechtstipps-categories",
    "rechtstipps-articles",
    "rechtstipps-featured",
    "rechtstipps-popular",
    "rechtstipps-top-authors",
    "rechtstipps-article",
  ],
} as const;

type CacheEvent = keyof typeof EVENT_TAGS;

function isCacheEvent(value: unknown): value is CacheEvent {
  return typeof value === "string" && value in EVENT_TAGS;
}

function isValidSignature(
  signature: string | null,
  timestamp: string | null,
  body: string,
  secret: string,
): boolean {
  if (!signature || !timestamp || !/^\d+$/.test(timestamp)) {
    return false;
  }

  const timestampSeconds = Number(timestamp);
  const ageSeconds = Math.abs(Date.now() / 1000 - timestampSeconds);
  if (!Number.isSafeInteger(timestampSeconds) || ageSeconds > MAX_TIMESTAMP_AGE_SECONDS) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");

  const receivedBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");

  return (
    receivedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(receivedBuffer, expectedBuffer)
  );
}

export async function POST(request: Request) {
  const secret = process.env.NEXT_CACHE_REVALIDATION_SECRET;
  if (!secret) {
    console.error("[cache-revalidate] NEXT_CACHE_REVALIDATION_SECRET is not configured");
    return NextResponse.json({ error: "Cache revalidation is not configured." }, { status: 503 });
  }

  const body = await request.text();
  if (
    !isValidSignature(
      request.headers.get("X-Juravia-Signature"),
      request.headers.get("X-Juravia-Timestamp"),
      body,
      secret,
    )
  ) {
    return NextResponse.json({ error: "Invalid cache revalidation signature." }, { status: 401 });
  }

  let payload: { event?: unknown };
  try {
    payload = JSON.parse(body) as { event?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!isCacheEvent(payload.event)) {
    return NextResponse.json({ error: "Unsupported cache event." }, { status: 400 });
  }

  const tags = EVENT_TAGS[payload.event];
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }

  return NextResponse.json({
    revalidated: true,
    event: payload.event,
    tags,
  });
}
