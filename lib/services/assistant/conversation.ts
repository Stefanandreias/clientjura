import { sanitizeResultsCta, type AssistantResultsCta } from "./links";
import {
  sanitizeQuickReplyIds,
  type AssistantQuickReplyId,
} from "./quick-replies";
import type { AssistantHistoryTurn, AssistantLawyerCard } from "./types";

/**
 * Per-tab conversation state for the assistant.
 *
 * Storage is `sessionStorage` on purpose: the conversation survives closing
 * and reopening the panel and a page reload, but never leaves the tab and
 * disappears with the browser session. There is no module-level state, no
 * shared context, no cookie, no URL parameter and no server persistence, so
 * two tabs — and two visitors — can never observe each other's messages.
 *
 * Only display-safe fields are persisted: message text and the backend-built
 * lawyer cards. Request headers, secrets, criteria echoes and provider
 * metadata are never written to storage.
 */

const STORAGE_KEY = "juravia:assistant:conversation:v1";

/** Bound on what we keep in memory and in storage (UI turns, not bytes). */
export const MAX_STORED_MESSAGES = 40;

/**
 * Bound on what we send upstream. Django accepts at most 10 turns; staying
 * below that keeps prompts small and leaves room for the current message.
 */
export const MAX_HISTORY_TURNS = 8;

/** Django rejects a history entry longer than this. */
const MAX_HISTORY_CHARS = 2000;

export type AssistantMessageRole = "user" | "assistant";

export type AssistantUiMessage = {
  id: string;
  role: AssistantMessageRole;
  text: string;
  /** Backend-built cards, rendered verbatim. Never derived on the client. */
  cards?: AssistantLawyerCard[];
  /**
   * Recognised relaxation options offered after a `no_results` answer. Only
   * the whitelisted id is stored; the German copy is resolved locally, so no
   * backend or persisted string is ever rendered as UI text.
   */
  quickReplies?: AssistantQuickReplyId[];
  /**
   * Backend-built link to the full results list, attached to the response
   * that produced these cards. Stored only after passing the internal-path
   * guard, and re-validated on restore.
   */
  resultsLink?: AssistantResultsCta;
  /** Marks a locally generated error notice so it is never sent upstream. */
  isError?: boolean;
};

export function createMessageId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isUiMessage(value: unknown): value is AssistantUiMessage {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    (candidate.role === "user" || candidate.role === "assistant") &&
    typeof candidate.text === "string"
  );
}

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.sessionStorage;
  } catch {
    // Storage can throw when blocked by privacy settings.
    return null;
  }
}

/**
 * Read the stored conversation. Any problem — unavailable storage, invalid
 * JSON, an older schema, a tampered payload — yields an empty conversation
 * instead of breaking the assistant.
 */
export function loadConversation(): AssistantUiMessage[] {
  const storage = getStorage();
  if (!storage) return [];

  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return [];
  }
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isUiMessage)
      .slice(-MAX_STORED_MESSAGES)
      .map((message) => {
        // Re-validate the persisted extras against the current rules, so a
        // stale or tampered payload can never surface unknown options or an
        // unsafe href.
        const quickReplies = sanitizeQuickReplyIds(message.quickReplies);
        return {
          ...message,
          quickReplies: quickReplies.length > 0 ? quickReplies : undefined,
          resultsLink: sanitizeResultsCta(message.resultsLink),
        };
      });
  } catch {
    return [];
  }
}

/** Persist the conversation, tolerating quota and privacy-mode failures. */
export function saveConversation(messages: AssistantUiMessage[]): void {
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify(messages.slice(-MAX_STORED_MESSAGES)),
    );
  } catch {
    // Quota exceeded or storage disabled: drop the cards, which dominate the
    // payload, and retry once with text only before giving up silently.
    try {
      const textOnly = messages
        .slice(-MAX_STORED_MESSAGES)
        .map(({ id, role, text, quickReplies, resultsLink, isError }) => ({
          id,
          role,
          text,
          quickReplies,
          resultsLink,
          isError,
        }));
      storage.setItem(STORAGE_KEY, JSON.stringify(textOnly));
    } catch {
      // Persistence is best-effort; the in-memory conversation still works.
    }
  }
}

/**
 * Build the bounded history sent to Django: the most recent real text turns
 * only. Locally generated error notices are excluded — they are UI state,
 * not part of the conversation the model should see.
 */
export function toApiHistory(
  messages: AssistantUiMessage[],
): AssistantHistoryTurn[] {
  return messages
    .filter((message) => !message.isError && message.text.trim().length > 0)
    .slice(-MAX_HISTORY_TURNS)
    .map((message) => ({
      role: message.role,
      content: message.text.trim().slice(0, MAX_HISTORY_CHARS),
    }));
}
