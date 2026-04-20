// lib/review/index.ts

// ─── Types ────────────────────────────────────────────────────────────────────
export type {
  ReviewSource,
  ReviewStatus,
  ModerationStatus,
  ReviewPublicItem,
  ReviewClientItem,
  LawyerTopEntry,
  UpsertDirectReviewPayload,
  CompleteVerifiedReviewPayload,
  UpdateDirectReviewPayload,
} from "./types";

// ─── Utils ────────────────────────────────────────────────────────────────────
export { getApiBase, jsonFetch, authJsonFetch, normalizeCity } from "./utils";

// ─── Review services ──────────────────────────────────────────────────────────
export {
  getPublicReviews,
  getMyReviews,
  upsertDirectReview,
  completeVerifiedReview,
  updateDirectReview,
} from "./review";

// ─── Top services ─────────────────────────────────────────────────────────────
export type { TopParams } from "./top";
export { getTopGlobal, getTopCity } from "./top";