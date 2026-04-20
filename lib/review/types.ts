// lib/review/types.ts

// ─── Enums (aliniate cu Review.Source / Status / ModerationStatus din models.py) ───

export type ReviewSource = "verified" | "direct";
export type ReviewStatus = "pending" | "completed";
export type ModerationStatus = "pending_approval" | "published" | "rejected";

// ─── ReviewPublicSerializer ───────────────────────────────────────────────────
// fields: id, rating, comment, reviewer_name, created_at, published_at

export type ReviewPublicItem = {
  id: string;
  rating: number;
  comment: string;
  reviewer_name: string;       // SerializerMethodField -> _full_name(reviewer)
  created_at: string;
  published_at: string | null;
};

// ─── ReviewClientListSerializer ───────────────────────────────────────────────
// fields: id, lawyer_id, lawyer_business_name, lawyer_slug, appointment_id,
//         source, status, rating, comment, moderation_status, created_at, updated_at

export type ReviewClientItem = {
  id: string;

  lawyer_id: string;
  lawyer_business_name: string;
  lawyer_slug: string;

  appointment_id: string | null;

  source: ReviewSource;
  status: ReviewStatus;

  rating: number | null;       // null când status=pending
  comment: string;

  moderation_status: ModerationStatus;

  created_at: string;
  updated_at: string;
};

// ─── LawyerTopEntrySerializer ─────────────────────────────────────────────────
// fields: lawyer_id, lawyer_business_name, lawyer_slug, lawyer_avatar_url,
//         city_label, city_key, review_count, avg_rating, bayes_score,
//         last_review_at, computed_at, window_days

export type LawyerTopEntry = {
  lawyer_id: string;
  lawyer_business_name: string;
  lawyer_slug: string;
  lawyer_avatar_url: string | null;  // source="lawyer.vendor_profile.avatar_url"

  city_label: string;
  city_key: string;

  review_count: number;

  // DecimalField serializat ca string de DRF – păstrăm string pentru fidelitate
  avg_rating: string;
  bayes_score: string;

  last_review_at: string | null;
  computed_at: string;
  window_days: number;
};

// ─── Payload: POST /client/ (upsert direct review) ───────────────────────────
// ReviewClientUpsertSerializer: lawyer_id (UUID), rating (1-5), comment?

export type UpsertDirectReviewPayload = {
  lawyer_id: string;   // UUID al LawyerProfile
  rating: number;      // 1..5, obligatoriu
  comment?: string;
};

// ─── Payload: POST /client/{id}/complete/ (completare verified review) ────────
// View preia rating + comment din body

export type CompleteVerifiedReviewPayload = {
  rating: number;      // 1..5, obligatoriu
  comment?: string;
};

// ─── Payload: PATCH /client/{id}/ (editare direct review) ─────────────────────
// Folosit în dashboard pentru a actualiza o recenzie existentă.

export type UpdateDirectReviewPayload = {
  rating?: number;
  comment?: string;
};