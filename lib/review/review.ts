// lib/review/review.ts

import { authedRequest } from "@/lib/api/api";
import { getApiBase } from "./utils";
import { serverPublicJsonFetchUrl } from "@/lib/services/public-api/server-fetch";
import type {
  ReviewClientItem,
  ReviewPublicItem,
  UpsertDirectReviewPayload,
  CompleteVerifiedReviewPayload,
  UpdateDirectReviewPayload,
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
  return serverPublicJsonFetchUrl<ReviewPublicItem[]>(url, {
    next: {
      revalidate: fetchOptions?.revalidate ?? 300,
      tags: ["public-reviews"],
    },
  });
}

// ─── GET /api/reviews/client/ ─────────────────────────────────────────────────
// ClientReviewPermission (role=client, autentificat)
// Returnează toate recenziile clientului autentificat (verified + direct, orice status)
// Opțional: ?lawyer_id=... (backend-ul filtrează în get_queryset)
// authedRequest: Bearer + refresh-on-401 + retry o singură dată (lib/api/api.ts)

export async function getMyReviews(
  params?: { lawyer_id?: string }
): Promise<ReviewClientItem[]> {
  const qs = new URLSearchParams();
  if (params?.lawyer_id) qs.set("lawyer_id", params.lawyer_id);

  const query = qs.toString();
  return authedRequest<ReviewClientItem[]>(
    `${PREFIX}/client/${query ? `?${query}` : ""}`
  );
}

// ─── POST /api/reviews/client/ ───────────────────────────────────────────────
// ClientReviewPermission
// Upsert recenzie directă: dacă există (reviewer, lawyer) → actualizează,
// altfel → creează cu source=direct, status=completed
// Backend: ReviewClientUpsertSerializer → returnează ReviewClientListSerializer

export async function upsertDirectReview(
  payload: UpsertDirectReviewPayload
): Promise<ReviewClientItem> {
  return authedRequest<ReviewClientItem>(`${PREFIX}/client/`, {
    method: "POST",
    body: payload,
  });
}

// ─── PATCH /api/reviews/client/{id}/ ─────────────────────────────────────────
// ClientReviewPermission
// Actualizează o recenzie existentă (ex: din dashboard).
// Backend: ReviewClientUpsertSerializer → returnează ReviewClientListSerializer

export async function updateDirectReview(
  reviewId: string,
  payload: UpdateDirectReviewPayload
): Promise<ReviewClientItem> {
  return authedRequest<ReviewClientItem>(`${PREFIX}/client/${reviewId}/`, {
    method: "PATCH",
    body: payload,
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
  return authedRequest<ReviewClientItem>(`${PREFIX}/client/${reviewId}/complete/`, {
    method: "POST",
    body: payload,
  });
}
