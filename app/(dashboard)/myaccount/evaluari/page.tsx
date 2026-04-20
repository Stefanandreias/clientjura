"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  getMyReviews,
  updateDirectReview, // Folosim updateDirectReview pentru editarea din dashboard
  completeVerifiedReview,
} from "@/lib/review";
import type { ReviewClientItem } from "@/lib/review";

// ─── Icons ────────────────────────────────────────────────────────────────────

const ArrowLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const StarIcon = ({
  filled,
  onClick,
  onMouseEnter,
  onMouseLeave,
  interactive = false,
  size = 16,
}: {
  filled: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  interactive?: boolean;
  size?: number;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? "#1a1a1a" : "none"}
    stroke={filled ? "#1a1a1a" : "#d1d5db"}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    onClick={onClick}
    onMouseEnter={onMouseEnter}
    onMouseLeave={onMouseLeave}
    className={interactive ? "cursor-pointer transition-transform hover:scale-110" : ""}
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

// ─── Moderation Badge ─────────────────────────────────────────────────────────

const MODERATION_CONFIG = {
  pending_approval: {
    label: "În așteptare aprobare",
    className: "bg-amber-50 border-amber-200 text-amber-700",
    dot: "bg-amber-400",
  },
  published: {
    label: "Publicată",
    className: "bg-green-50 border-green-200 text-green-700",
    dot: "bg-green-500",
  },
  rejected: {
    label: "Respinsă",
    className: "bg-red-50 border-red-200 text-red-700",
    dot: "bg-red-500",
  },
} as const;

function ModerationBadge({ status }: { status: ReviewClientItem["moderation_status"] }) {
  const config = MODERATION_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-semibold tracking-wide uppercase ${config.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-green-50 border border-green-200 text-green-700 text-[11px] font-semibold tracking-wide uppercase">
      <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
      Achiziție verificată
    </span>
  );
}

// ─── Utils ────────────────────────────────────────────────────────────────────

const getInitials = (name: string) => {
  const clean = name.replace(/^Av\.\s+/i, "");
  const parts = clean.split(" ").filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ro-RO", { year: "numeric", month: "long", day: "numeric" });

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse bg-gray-100 rounded-lg ${className}`} />;
}

function ReviewSkeleton() {
  return (
    <div className="py-6 border-b border-gray-200">
      <div className="flex items-center gap-3 mb-3">
        <Skeleton className="w-12 h-12 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="w-36 h-4" />
          <Skeleton className="w-24 h-3" />
        </div>
      </div>
      <Skeleton className="w-24 h-4 mb-3" />
      <Skeleton className="w-full h-12" />
    </div>
  );
}

// ─── Pending Card ─────────────────────────────────────────────────────────────

function PendingReviewCard({
  review,
  onCompleted,
}: {
  review: ReviewClientItem;
  onCompleted: (updated: ReviewClientItem) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Vă rugăm să acordați o notă (1-5 stele).");
      return;
    }
    if (comment.trim() === "") {
      toast.error("Vă rugăm să scrieți un comentariu.");
      return;
    }
    setSaving(true);
    try {
      const updated = await completeVerifiedReview(review.id, {
        rating,
        comment: comment.trim(),
      });
      onCompleted(updated);
      toast.success("Evaluarea a fost trimisă! Va fi publicată după aprobare.");
    } catch (err) {
      toast.error("A apărut o eroare. Vă rugăm să încercați din nou.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!isEditing) {
    return (
      <div className="py-5 px-5 border border-[#EBEBEB] bg-[#F7F7F7] rounded-2xl mb-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gray-200 text-gray-600 font-semibold shrink-0 text-sm">
            {getInitials(review.lawyer_business_name)}
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1a1a1a]">{review.lawyer_business_name}</h3>
            <p className="text-sm text-gray-500">
              Programare finalizată pe {review.created_at ? formatDate(review.created_at) : "—"}
            </p>
          </div>
        </div>
        <p className="text-sm font-medium text-[#1a1a1a] mb-4">Cum a decurs interacțiunea cu avocatul?</p>
        <button
          onClick={() => setIsEditing(true)}
          className="px-5 py-2.5 bg-[#008060] hover:bg-[#006e52] text-white text-sm font-medium rounded-lg transition-colors w-full sm:w-auto"
        >
          Acordă o notă
        </button>
      </div>
    );
  }

  return (
    <div className="py-5 px-5 border border-[#EBEBEB] bg-[#F7F7F7] rounded-2xl mb-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gray-200 text-gray-600 font-semibold shrink-0 text-sm">
          {getInitials(review.lawyer_business_name)}
        </div>
        <div>
          <h3 className="text-base font-semibold text-[#1a1a1a]">{review.lawyer_business_name}</h3>
          <VerifiedBadge />
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-200">
        <div className="mb-3">
          <label className="block text-xs font-medium text-gray-500 mb-1.5">Acordă nota</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <StarIcon
                key={star}
                filled={star <= (hoverRating || rating)}
                interactive
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                size={20}
              />
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-500 mb-1.5">Scrie recenzia</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ex: Un profesionist desăvârșit, mi-a explicat foarte clar..."
            rows={4}
            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition resize-none"
          />
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={() => setIsEditing(false)}
            className="px-4 py-2 text-sm font-medium text-[#1a1a1a] hover:bg-gray-100 rounded-lg transition-colors"
            disabled={saving}
          >
            Anulează
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="px-4 py-2 bg-[#008060] hover:bg-[#006e52] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {saving ? "Se trimite..." : "Publică evaluarea"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Completed Card ───────────────────────────────────────────────────────────

function CompletedReviewCard({
  review,
  onUpdated,
}: {
  review: ReviewClientItem;
  onUpdated: (updated: ReviewClientItem) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editRating, setEditRating] = useState(review.rating ?? 0);
  const [editComment, setEditComment] = useState(review.comment ?? "");
  const [hoverRating, setHoverRating] = useState(0);
  const [saving, setSaving] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const maxLength = 140;
  const isLong = (review.comment?.length ?? 0) > maxLength;
  const displayText = isExpanded
    ? review.comment
    : (review.comment?.slice(0, maxLength) ?? "") + (isLong ? "..." : "");

  const handleSave = async () => {
    if (editRating === 0) {
      toast.error("Vă rugăm să acordați o notă (1-5 stele).");
      return;
    }
    if (editComment.trim() === "") {
      toast.error("Vă rugăm să scrieți un comentariu.");
      return;
    }
    setSaving(true);
    try {
      // Editare: trimitem o cerere PATCH doar cu nota și comentariul
      const updated = await updateDirectReview(review.id, {
        rating: editRating,
        comment: editComment.trim(),
      });
      onUpdated(updated);
      setIsEditing(false);
      toast.success("Evaluarea a fost actualizată! Va fi reverificată înainte de publicare.");
    } catch (err) {
      toast.error("A apărut o eroare. Vă rugăm să încercați din nou.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditRating(review.rating ?? 0);
    setEditComment(review.comment ?? "");
    setIsEditing(false);
  };

  return (
    <div className="py-6 border-b border-gray-200 last:border-0">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gray-200 text-gray-600 font-semibold shrink-0 text-sm">
            {getInitials(review.lawyer_business_name)}
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1a1a1a]">{review.lawyer_business_name}</h3>
            {!isEditing && (
              <div className="flex flex-wrap items-center gap-2 mt-1">
                {review.source === "verified" && <VerifiedBadge />}
                <ModerationBadge status={review.moderation_status} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rejected reason notice */}
      {!isEditing && review.moderation_status === "rejected" && (
        <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
          Evaluarea a fost respinsă. O puteți edita și retrimite spre aprobare.
        </div>
      )}

      {isEditing ? (
        <div className="mt-2 bg-gray-50 p-4 rounded-xl border border-gray-200">
          <div className="mb-3">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Acordă nota</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <StarIcon
                  key={star}
                  filled={star <= (hoverRating || editRating)}
                  interactive
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setEditRating(star)}
                  size={20}
                />
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Scrie recenzia</label>
            <textarea
              value={editComment}
              onChange={(e) => setEditComment(e.target.value)}
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition resize-none bg-white"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={handleCancelEdit}
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-[#1a1a1a] hover:bg-gray-200 rounded-lg transition-colors"
            >
              Anulează
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-[#008060] hover:bg-[#006e52] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {saving ? "Se salvează..." : "Salvează"}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 mb-3">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <StarIcon key={star} filled={star <= (review.rating ?? 0)} />
              ))}
            </div>
            <span className="text-sm text-gray-500">· {formatDate(review.updated_at)}</span>
          </div>

          <p className="text-sm text-[#1a1a1a] leading-relaxed whitespace-pre-line">{displayText}</p>

          {isLong && !isExpanded && (
            <button onClick={() => setIsExpanded(true)} className="text-sm font-semibold text-[#1a1a1a] underline mt-1 hover:text-gray-700 transition-colors">
              Afișează mai multe
            </button>
          )}
          {isExpanded && (
            <button onClick={() => setIsExpanded(false)} className="text-sm font-semibold text-gray-500 hover:text-[#1a1a1a] underline mt-1 transition-colors block">
              Afișează mai puțin
            </button>
          )}

          <div className="mt-5">
            <button
              onClick={() => setIsEditing(true)}
              className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline transition-colors"
            >
              Editează
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyCompleted() {
  return (
    <div className="py-12 text-center text-sm text-gray-500">
      Nu aveți evaluări publicate în istoric.
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function EvaluariPage() {
  const [reviews, setReviews] = useState<ReviewClientItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyReviews();
      setReviews(data);
    } catch (err) {
      console.error(err);
      setError("Nu am putut încărca evaluările. Vă rugăm să reîncercați.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // Când un pending devine completed, înlocuim în listă
  const handleCompleted = (updated: ReviewClientItem) => {
    setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  // Când un completed e editat, înlocuim în listă
  const handleUpdated = (updated: ReviewClientItem) => {
    setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const pendingReviews = reviews.filter((r) => r.status === "pending");
  const completedReviews = reviews.filter((r) => r.status === "completed");

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6">

        {/* Back */}
        <div className="mb-6">
          <Link href="/myaccount" className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 hover:underline">
            <ArrowLeftIcon />
            Înapoi la contul meu
          </Link>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-[#1a1a1a] leading-tight">Evaluările mele</h1>
          <p className="text-sm text-[#1a1a1a] mt-1">Aici poți vedea și gestiona recenziile pe care le-ai acordat avocaților.</p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button onClick={fetchReviews} className="text-xs font-semibold underline whitespace-nowrap">
              Reîncearcă
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <>
            <ReviewSkeleton />
            <ReviewSkeleton />
            <ReviewSkeleton />
          </>
        )}

        {!loading && !error && (
          <>
            {/* Pending */}
            {pendingReviews.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-bold text-[#1a1a1a] mb-4">De finalizat</h2>
                {pendingReviews.map((review) => (
                  <PendingReviewCard
                    key={review.id}
                    review={review}
                    onCompleted={handleCompleted}
                  />
                ))}
              </div>
            )}

            {/* Completed */}
            <div>
              <h2 className="text-lg font-bold text-[#1a1a1a] mb-2 border-b border-gray-200 pb-2">
                Istoric evaluări ({completedReviews.length})
              </h2>
              {completedReviews.length > 0 ? (
                <div>
                  {completedReviews.map((review) => (
                    <CompletedReviewCard
                      key={review.id}
                      review={review}
                      onUpdated={handleUpdated}
                    />
                  ))}
                </div>
              ) : (
                <EmptyCompleted />
              )}
            </div>
          </>
        )}

      </div>
    </div>
  );
}