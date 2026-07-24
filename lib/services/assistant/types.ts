/**
 * Types for the Juravia assistant, mirroring the Django `ai_juravia`
 * response contract. The backend is the sole authority for matching and for
 * every factual statement about a lawyer; nothing here may be widened or
 * re-interpreted on the client.
 */

/** Conversation roles accepted by the backend. There is no client `system`. */
export type AssistantRole = "user" | "assistant";

export type AssistantHistoryTurn = {
  role: AssistantRole;
  content: string;
};

export type AssistantRequestBody = {
  message: string;
  history: AssistantHistoryTurn[];
};

/** Service pricing types; never comparable across groups. */
export type AssistantPricingType =
  | "fixed"
  | "from"
  | "hourly"
  | "range"
  | "percentage"
  | "ratg_ahk"
  | "on_request";

/** Stable price representation. Amounts are decimal strings or null. */
export type AssistantPricingPayload = {
  type: AssistantPricingType;
  currency: string;
  amount: string | null;
  percentage_rate: string | null;
  percentage_basis: string | null;
  minimum_amount: string | null;
  maximum_amount: string | null;
  note: string;
};

export type AssistantMatchedVia = "catalog" | "domain" | "custom_text";

export type AssistantMatchedService = {
  service_key: string | null;
  name: string;
  pricing: AssistantPricingPayload;
  matched_via: AssistantMatchedVia;
};

export type AssistantCategoryRef = {
  title: string;
  slug: string | null;
};

/** Structured, backend-verified reasons a lawyer matched. Display only. */
export type AssistantMatchReason = {
  kind: string;
  value: string | null;
};

/**
 * One lawyer, entirely backend-built. `online_price_from` is the video
 * consultation price per 30 minutes — the listing's generic `price_from` is
 * deliberately absent from this contract and must never be substituted.
 */
export type AssistantLawyerCard = {
  lawyer_id: string;
  slug: string;
  profile_path: string;
  business_name: string;
  avatar_url: string | null;
  city: string | null;
  categories: AssistantCategoryRef[];
  rating_avg: string | null;
  rating_count: number;
  online_price_from: string | null;
  matched_services: AssistantMatchedService[];
  languages: string[];
  legal_verified: boolean;
  match_reasons: AssistantMatchReason[];
};

/** Internal results URL; null when the public page cannot reproduce it. */
export type AssistantResultLink = {
  path: string;
  label: string;
  applied_filters: Record<string, string>;
};

export type AssistantRelaxation = {
  description: string;
  dropped_criterion: string;
  link: AssistantResultLink | null;
};

export type AssistantPriceGroup = {
  pricing_type: AssistantPricingType;
  lawyer_count: number;
  rankable: boolean;
  entry_amount: string | null;
};

export type AssistantMatchResult = {
  status: "results" | "no_results";
  total_count: number;
  cards: AssistantLawyerCard[];
  results_link: AssistantResultLink | null;
  pricing_note: string | null;
  price_groups: AssistantPriceGroup[];
  relaxations: AssistantRelaxation[];
};

export type AssistantClarificationOption = {
  label: string;
};

export type AssistantClarification = {
  id: string;
  question: string;
  kind: "single_choice" | "free_text";
  options: AssistantClarificationOption[];
  topic: string;
};

export type AssistantResponseType =
  | "cards"
  | "no_results"
  | "clarification"
  | "info"
  | "unavailable";

export type AssistantResponse = {
  type: AssistantResponseType;
  message: string;
  match_result: AssistantMatchResult | null;
  clarification: AssistantClarification | null;
  disclaimer: string | null;
  advice_boundary: boolean;
};

/** Error vocabulary emitted by the BFF route. Never upstream detail. */
export type AssistantErrorCode =
  | "invalid_request"
  | "too_large"
  | "rate_limited"
  | "unavailable";

export type AssistantResult =
  | { ok: true; response: AssistantResponse }
  | { ok: false; code: AssistantErrorCode };
