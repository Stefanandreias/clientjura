import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Dedicated BFF route for the Juravia assistant.
 *
 * The browser never talks to Django directly: it posts here, and this route
 * attaches the server-only internal key. Deliberately separate from
 * `/api/site/[...path]` — that proxy carries the PUBLIC api key and a public
 * route allowlist; this one carries a different secret and a single fixed
 * upstream endpoint.
 *
 * Security posture:
 * - POST only (any other method is rejected by the App Router with 405).
 * - The request body is validated and capped at 32 KB of ACTUAL bytes before
 *   anything is forwarded.
 * - No browser header is forwarded except a sanitized client IP, so the
 *   Django throttle can key on the real caller. An internal-key header sent
 *   by a browser is always ignored and replaced by the server-side value.
 * - Upstream failures collapse into a small fixed error vocabulary; Django
 *   error bodies, model/provider errors, and the upstream URL never reach
 *   the browser.
 * - No caching and no server-side conversation state: history arrives with
 *   every request, so multiple Azure instances stay interchangeable.
 */

const MAX_BODY_BYTES = 32 * 1024;
const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_TURNS = 10;
const MAX_HISTORY_CHARS = 2000;
const UPSTREAM_TIMEOUT_MS = 30_000;

type AssistantErrorCode =
  | "invalid_request"
  | "too_large"
  | "rate_limited"
  | "unavailable";

type HistoryTurn = { role: "user" | "assistant"; content: string };

function errorResponse(code: AssistantErrorCode, status: number) {
  return NextResponse.json(
    { ok: false, error: { code } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/** Accept only the exact conversation shape the Django endpoint expects. */
function parsePayload(
  raw: string,
): { message: string; history: HistoryTurn[] } | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return null;
  }

  const body = parsed as Record<string, unknown>;
  for (const key of Object.keys(body)) {
    if (key !== "message" && key !== "history") return null;
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > MAX_MESSAGE_CHARS) return null;

  const history: HistoryTurn[] = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history) || body.history.length > MAX_HISTORY_TURNS) {
      return null;
    }

    for (const entry of body.history) {
      if (typeof entry !== "object" || entry === null) return null;
      const turn = entry as Record<string, unknown>;
      const role = turn.role;
      const content = typeof turn.content === "string" ? turn.content.trim() : "";
      if (role !== "user" && role !== "assistant") return null;
      if (!content || content.length > MAX_HISTORY_CHARS) return null;
      history.push({ role, content });
    }
  }

  return { message, history };
}

/**
 * Forward only the calling client's IP so Django throttles per visitor
 * instead of per Next instance. Sanitized and truncated: a client-supplied
 * chain is never passed through verbatim.
 */
function clientIpHeader(request: NextRequest): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (!forwarded) return null;

  const first = forwarded.split(",")[0]?.trim() ?? "";
  if (!first || first.length > 45) return null;
  if (!/^[0-9a-f:.]+$/i.test(first)) return null;

  return first;
}

function mapUpstreamStatus(status: number): AssistantErrorCode {
  if (status === 429) return "rate_limited";
  if (status === 400 || status === 413 || status === 415) return "invalid_request";
  return "unavailable";
}

export async function POST(request: NextRequest) {
  const declaredLength = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return errorResponse("too_large", 413);
  }

  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
    return errorResponse("too_large", 413);
  }

  const payload = parsePayload(raw);
  if (!payload) {
    return errorResponse("invalid_request", 400);
  }

  const apiKey = process.env.AI_INTERNAL_API_KEY;
  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
  if (!apiKey || !base) {
    console.error("[assistant] AI_INTERNAL_API_KEY or API base URL is not configured");
    return errorResponse("unavailable", 503);
  }

  const headers = new Headers({
    "content-type": "application/json",
    accept: "application/json",
    "X-AI-INTERNAL-KEY": apiKey,
  });
  const clientIp = clientIpHeader(request);
  if (clientIp) headers.set("x-forwarded-for", clientIp);

  let upstream: Response;
  try {
    upstream = await fetch(`${base}/api/internal/ai/assistant/`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    // Network failure or timeout: never surface the upstream URL or cause.
    return errorResponse("unavailable", 502);
  }

  if (!upstream.ok) {
    return errorResponse(mapUpstreamStatus(upstream.status), upstream.status);
  }

  let body: unknown;
  try {
    body = await upstream.json();
  } catch {
    return errorResponse("unavailable", 502);
  }

  const assistantResponse = (body as { response?: unknown } | null)?.response;
  if (typeof assistantResponse !== "object" || assistantResponse === null) {
    return errorResponse("unavailable", 502);
  }

  // Re-emit only the assistant payload, never the raw upstream envelope.
  return NextResponse.json(
    { ok: true, response: assistantResponse },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
