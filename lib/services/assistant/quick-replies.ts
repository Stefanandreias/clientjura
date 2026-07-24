import type { AssistantRelaxation } from "./types";

/**
 * Quick replies offered after a `no_results` answer.
 *
 * The backend's `relaxations[].description` is an internal English string
 * ("Drop the price requirement.") and its `link` is a listing URL. Neither is
 * ever rendered or followed. Instead we recognise a small, explicit set of
 * `dropped_criterion` values and offer our own German copy for them.
 *
 * Only the whitelisted id is persisted; the label and the submitted sentence
 * are resolved from this table at render time. A tampered or outdated
 * sessionStorage payload can therefore never inject text into the chat, and
 * an unknown or future criterion simply produces no button at all.
 */

export type AssistantQuickReplyId = "rating" | "price";

type QuickReplyCopy = {
  /** Button text: understated, clearly optional. */
  label: string;
  /** Sent verbatim as a normal user message when the button is clicked. */
  message: string;
};

const QUICK_REPLIES: Record<AssistantQuickReplyId, QuickReplyCopy> = {
  rating: {
    label: "Bewertung weniger wichtig",
    message:
      "Bitte lockere die Bewertungsanforderung und behalte alle anderen Kriterien bei.",
  },
  price: {
    label: "Preislimit lockern",
    message:
      "Bitte lockere das Preislimit und behalte alle anderen Kriterien bei.",
  },
};

export function isQuickReplyId(value: unknown): value is AssistantQuickReplyId {
  return value === "rating" || value === "price";
}

export function getQuickReplyCopy(id: AssistantQuickReplyId): QuickReplyCopy {
  return QUICK_REPLIES[id];
}

/**
 * Map backend relaxations to recognised quick-reply ids, deduplicated and in
 * the order the backend suggested them. Unknown criteria are dropped.
 */
export function toQuickReplyIds(
  relaxations: AssistantRelaxation[] | undefined,
): AssistantQuickReplyId[] {
  if (!relaxations?.length) return [];

  const ids: AssistantQuickReplyId[] = [];
  for (const relaxation of relaxations) {
    const criterion = relaxation?.dropped_criterion;
    if (isQuickReplyId(criterion) && !ids.includes(criterion)) {
      ids.push(criterion);
    }
  }
  return ids;
}

/** Keep only known ids — used when restoring a persisted conversation. */
export function sanitizeQuickReplyIds(value: unknown): AssistantQuickReplyId[] {
  if (!Array.isArray(value)) return [];
  const ids: AssistantQuickReplyId[] = [];
  for (const entry of value) {
    if (isQuickReplyId(entry) && !ids.includes(entry)) ids.push(entry);
  }
  return ids;
}
