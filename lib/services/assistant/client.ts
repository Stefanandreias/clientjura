import type {
  AssistantHistoryTurn,
  AssistantResponse,
  AssistantResult,
} from "./types";

/**
 * Browser-side assistant client.
 *
 * Calls only the same-origin BFF route (`/api/assistant`), never Django and
 * never with any credential: the internal key exists solely on the server.
 * This is a user-triggered mutation, so it deliberately uses plain fetch
 * rather than SWR — there is nothing to cache or revalidate.
 */

const ASSISTANT_ENDPOINT = "/api/assistant";

/** Backend bounds, mirrored so the UI fails fast instead of round-tripping. */
export const MAX_MESSAGE_CHARS = 2000;

function isAssistantResponse(value: unknown): value is AssistantResponse {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.type === "string" &&
    typeof candidate.message === "string"
  );
}

export async function sendAssistantMessage(input: {
  message: string;
  history: AssistantHistoryTurn[];
  signal?: AbortSignal;
}): Promise<AssistantResult> {
  const message = input.message.trim();
  if (!message || message.length > MAX_MESSAGE_CHARS) {
    return { ok: false, code: "invalid_request" };
  }

  let response: Response;
  try {
    response = await fetch(ASSISTANT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: input.history }),
      cache: "no-store",
      signal: input.signal,
    });
  } catch (error) {
    // Rethrow aborts so callers can distinguish an unmount from a failure.
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return { ok: false, code: "unavailable" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { ok: false, code: "unavailable" };
  }

  if (!response.ok) {
    const code = (payload as { error?: { code?: unknown } } | null)?.error?.code;
    if (
      code === "invalid_request" ||
      code === "too_large" ||
      code === "rate_limited" ||
      code === "unavailable"
    ) {
      return { ok: false, code };
    }
    return { ok: false, code: "unavailable" };
  }

  const assistantResponse = (payload as { response?: unknown } | null)?.response;
  if (!isAssistantResponse(assistantResponse)) {
    return { ok: false, code: "unavailable" };
  }

  return { ok: true, response: assistantResponse };
}
