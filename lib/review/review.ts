// lib/review/review.ts

import { getApiBase, jsonFetch, authJsonFetch } from "./utils";
import type {
  ReviewClientItem,
  ReviewPublicItem,
  UpsertDirectReviewPayload,
  CompleteVerifiedReviewPayload,
} from "./types";

const PREFIX = "/api/reviews";

// ─── GET /api/reviews/public/?lawyer_id=... | ?lawyer_slug=... ────────────────
// PublicReadOnlyPermission (AllowAny GET)
// Returnează doar recenzii published + completed + avocat activ
// Cel puțin unul dintre parametri e obligatoriu (backend returnează 400 altfel)

export async function getPublicReviews(
  params: { lawyer_id?: string; lawyer_slug?: string },
  fetchOptions?: { revalidate?: number }
): Promise<ReviewPublicItem[]> {
  const apiBase = getApiBase();

  const qs = new URLSearchParams();
  if (params.lawyer_id) qs.set("lawyer_id", params.lawyer_id);
  if (params.lawyer_slug) qs.set("lawyer_slug", params.lawyer_slug);

  if (!qs.toString()) {
    throw new Error("[review] getPublicReviews: lawyer_id sau lawyer_slug sunt obligatorii");
  }

  const url = `${apiBase}${PREFIX}/public/?${qs.toString()}`;
  return jsonFetch<ReviewPublicItem[]>(url, {
    next: { revalidate: fetchOptions?.revalidate ?? 300 },
  });
}

// ─── GET /api/reviews/client/ ─────────────────────────────────────────────────
// ClientReviewPermission (role=client, autentificat)
// Returnează toate recenziile clientului autentificat (verified + direct, orice status)

export async function getMyReviews(): Promise<ReviewClientItem[]> {
  const apiBase = getApiBase();
  const url = `${apiBase}${PREFIX}/client/`;
  return authJsonFetch<ReviewClientItem[]>(url, { cache: "no-store" });
}

// ─── POST /api/reviews/client/ ───────────────────────────────────────────────
// ClientReviewPermission
// Upsert recenzie directă: dacă există (reviewer, lawyer) → actualizează,
// altfel → creează cu source=direct, status=completed
// Backend: ReviewClientUpsertSerializer → returnează ReviewClientListSerializer

export async function upsertDirectReview(
  payload: UpsertDirectReviewPayload
): Promise<ReviewClientItem> {
  const apiBase = getApiBase();
  const url = `${apiBase}${PREFIX}/client/`;

  return authJsonFetch<ReviewClientItem>(url, {
    method: "POST",
    cache: "no-store",
    body: JSON.stringify(payload),
  });
}

// ─── PATCH /api/reviews/client/{id}/ ─────────────────────────────────────────
// ClientReviewPermission
// Actualizează o recenzie existentă (ex: din dashboard).
// Backend: ReviewClientUpsertSerializer → returnează ReviewClientListSerializer

import type { UpdateDirectReviewPayload } from "./types"; // Asigură-te că e importat sus

export async function updateDirectReview(
  reviewId: string,
  payload: UpdateDirectReviewPayload
): Promise<ReviewClientItem> {
  const apiBase = getApiBase();
  const url = `${apiBase}${PREFIX}/client/${reviewId}/`;

  return authJsonFetch<ReviewClientItem>(url, {
    method: "PATCH",
    cache: "no-store",
    body: JSON.stringify(payload),
  });
}

// ─── POST /api/reviews/client/{id}/complete/ ─────────────────────────────────
// ClientReviewPermission
// Completează o recenzie VERIFIED (source=verified, status=pending)
// după ce programarea a fost finalizată (signal → Review creat automat)
// Backend preia: { rating, comment? } și returnează ReviewClientListSerializer

export async function completeVerifiedReview(
  reviewId: string,
  payload: CompleteVerifiedReviewPayload
): Promise<ReviewClientItem> {
  const apiBase = getApiBase();
  const url = `${apiBase}${PREFIX}/client/${reviewId}/complete/`;

  return authJsonFetch<ReviewClientItem>(url, {
    method: "POST",
    cache: "no-store",
    body: JSON.stringify(payload),
  });
}