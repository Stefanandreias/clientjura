"use client";

import { useState, useEffect, useMemo } from "react";
import { Star, Search, PenLine } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { upsertDirectReview } from "@/lib/review";
import { TokenStorage } from "@/lib/cookies/token-storage";
import type { ReviewPublicItem } from "@/lib/review";

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  reviews: ReviewPublicItem[];
  lawyerId: string;
};

// ─── Utils ────────────────────────────────────────────────────────────────────

const getInitials = (name: string): string => {
  const parts = (name || "").trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const formatDate = (iso: string): string => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("de-AT", { year: "numeric", month: "long" });
};

const computeAvgRating = (reviews: ReviewPublicItem[]): number => {
  if (!reviews.length) return 0;
  return reviews.reduce((acc, r) => acc + (r.rating ?? 0), 0) / reviews.length;
};

const computeDistribution = (reviews: ReviewPublicItem[]): Record<number, number> => {
  const dist: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    const star = Math.round(r.rating ?? 0);
    if (star >= 1 && star <= 5) dist[star]++;
  });
  return dist;
};

// Avatar color — deterministă din nume (hash simplu)
const AVATAR_COLORS = [
  { bg: "bg-violet-100", text: "text-violet-700" },
  { bg: "bg-sky-100",    text: "text-sky-700"    },
  { bg: "bg-emerald-100",text: "text-emerald-700" },
  { bg: "bg-amber-100",  text: "text-amber-700"  },
  { bg: "bg-rose-100",   text: "text-rose-700"   },
  { bg: "bg-teal-100",   text: "text-teal-700"   },
  { bg: "bg-orange-100", text: "text-orange-700" },
  { bg: "bg-indigo-100", text: "text-indigo-700" },
];

const getAvatarColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const getReviewDate = (review: ReviewPublicItem) =>
  review.published_at
    ? formatDate(review.published_at)
    : review.created_at
    ? formatDate(review.created_at)
    : "";

// ─── Star Rating Display ──────────────────────────────────────────────────────

function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const cls = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${cls} ${
            i <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "fill-neutral-200 text-neutral-200"
          }`}
        />
      ))}
    </div>
  );
}

// ─── Star Rating Interactive ──────────────────────────────────────────────────

function StarRatingInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-8 h-8 cursor-pointer transition-all duration-150 hover:scale-110 ${
            star <= (hover || value)
              ? "fill-amber-400 text-amber-400"
              : "fill-neutral-200 text-neutral-200"
          }`}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}
        />
      ))}
    </div>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

function Avatar({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) {
  const dim = size === "md" ? "w-11 h-11 text-sm" : "w-9 h-9 text-xs";
  const color = getAvatarColor(name || "?");
  return (
    <div className={`${dim} ${color.bg} ${color.text} rounded-full font-bold flex items-center justify-center shrink-0 select-none`}>
      {getInitials(name)}
    </div>
  );
}

// ─── Rating Summary Bar ───────────────────────────────────────────────────────

function RatingSummary({ reviews }: { reviews: ReviewPublicItem[] }) {
  const avg = computeAvgRating(reviews);
  const dist = computeDistribution(reviews);
  const total = reviews.length;

  return (
    <div className="flex flex-col sm:flex-row gap-6 sm:gap-10 p-5 bg-neutral-50 border border-neutral-200 rounded-2xl">
      {/* Scor mare */}
      <div className="flex flex-col items-center justify-center shrink-0 min-w-20">
        <span className="text-5xl font-bold text-neutral-900 leading-none tracking-tight">
          {avg.toFixed(1)}
        </span>
        <div className="flex gap-0.5 mt-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${
                i <= Math.round(avg) ? "fill-amber-400 text-amber-400" : "fill-neutral-200 text-neutral-200"
              }`}
            />
          ))}
        </div>
        <span className="text-xs text-neutral-500 mt-1.5">{total} {total === 1 ? "Bewertung" : "Bewertungen"}</span>
      </div>

      {/* Distribuție pe stele */}
      <div className="flex-1 flex flex-col justify-center gap-1.5">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = dist[star] ?? 0;
          const pct = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={star} className="flex items-center gap-2.5">
              <span className="text-xs text-neutral-500 w-3 shrink-0">{star}</span>
              <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
              <div className="flex-1 h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs text-neutral-400 w-4 text-right shrink-0">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Review Card (grilă) ──────────────────────────────────────────────────────

function ReviewCard({ review }: { review: ReviewPublicItem }) {
  const [expanded, setExpanded] = useState(false);
  const content = review.comment ?? "";
  const isLong = content.length > 160;
  const display = isLong && !expanded ? content.slice(0, 160) + "..." : content;

  return (
    <div className="flex flex-col gap-3 p-4 bg-white border border-neutral-200 rounded-xl hover:border-neutral-300 hover:shadow-sm transition-all duration-200">
      <div className="flex items-center gap-2.5">
        <Avatar name={review.reviewer_name ?? ""} size="sm" />
        <div>
          <p className="text-sm font-semibold text-neutral-900 leading-tight">{review.reviewer_name}</p>
          <p className="text-xs text-neutral-400">{getReviewDate(review)}</p>
        </div>
      </div>
      <StarRating rating={review.rating} />
      <p className="text-sm text-neutral-600 leading-relaxed flex-1">{display}</p>
      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs font-semibold text-neutral-900 underline underline-offset-2 hover:no-underline self-start"
        >
          {expanded ? "Weniger anzeigen" : "Alles lesen"}
        </button>
      )}
    </div>
  );
}

// ─── Full Review Card (modal) ─────────────────────────────────────────────────

function FullReviewCard({ review }: { review: ReviewPublicItem }) {
  return (
    <div className="py-5 border-b border-neutral-100 last:border-b-0">
      <div className="flex items-center gap-3 mb-3">
        <Avatar name={review.reviewer_name ?? ""} size="md" />
        <div>
          <p className="text-sm font-semibold text-neutral-900">{review.reviewer_name}</p>
          <p className="text-xs text-neutral-400">{getReviewDate(review)}</p>
        </div>
      </div>
      <StarRating rating={review.rating} size="md" />
      <p className="text-sm text-neutral-700 leading-relaxed mt-2">{review.comment}</p>
    </div>
  );
}

// ─── All Reviews (modal/drawer content) ──────────────────────────────────────

function AllReviewsContent({ reviews, avgRating }: { reviews: ReviewPublicItem[]; avgRating: number }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return reviews;
    return reviews.filter(
      (r) =>
        r.reviewer_name?.toLowerCase().includes(q) ||
        r.comment?.toLowerCase().includes(q)
    );
  }, [reviews, query]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-5 shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
          <span className="text-2xl font-bold text-neutral-900">{avgRating.toFixed(1)}</span>
          <span className="text-sm text-placeholder ml-1">· {reviews.length} Bewertungen</span>
        </div>
        <div className="relative mt-4">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nach Name oder Inhalt suchen..."
            className="w-full pl-10 pr-4 py-2.5 border border-neutral-200 rounded-xl text-sm bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent focus:bg-white transition-all"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto -mx-6 px-6">
        {filtered.length > 0 ? (
          filtered.map((r) => <FullReviewCard key={r.id} review={r} />)
        ) : (
          <div className="py-12 text-center">
            <Search className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm text-neutral-500">Keine Bewertung gefunden für „{query}"</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-neutral-200 rounded-2xl bg-neutral-50">
      <div className="flex gap-0.5 mb-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} className="w-5 h-5 fill-neutral-300 text-neutral-300" />
        ))}
      </div>
      <p className="text-sm font-medium text-[#1a1a1a]">Noch keine veröffentlichten Bewertungen</p>
      <p className="text-xs text-placeholder mt-1">Seien Sie der Erste, der eine Bewertung abgibt</p>
    </div>
  );
}

// ─── Role hook ────────────────────────────────────────────────────────────────

function useClientRole(): "client" | "other" | "unauthenticated" {
  // Inițializăm mereu cu 'unauthenticated' pentru a garanta potrivirea la Hydration
  const [role, setRole] = useState<"client" | "other" | "unauthenticated">("unauthenticated");

  useEffect(() => {
    // Acest cod rulează exclusiv pe client, după prima randare
    const token = TokenStorage.getAccessToken();
    console.log("[useClientRole] token:", token ? "exists" : "null");
    
    if (!token) {
      setRole("unauthenticated");
      return;
    }
    
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      console.log("[useClientRole] payload:", payload);
      setRole(payload?.role === "client" ? "client" : "other");
    } catch {
      setRole("unauthenticated");
    }
  }, []);

  return role;
}

// ─── Direct Review Form ───────────────────────────────────────────────────────

const RATING_LABELS = ["", "Sehr schlecht", "Schlecht", "Akzeptabel", "Gut", "Ausgezeichnet"];

function DirectReviewForm({ lawyerId }: { lawyerId: string }) {
  const role = useClientRole();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  // Stare pentru verificarea recenziilor existente
  const [hasReviewed, setHasReviewed] = useState<boolean | null>(null);

  // Verificăm dacă clientul a lăsat deja o recenzie
  useEffect(() => {
    if (role !== "client") return;

    const checkExistingReview = async () => {
      try {
        const token = TokenStorage.getAccessToken();
        if (!token) return;

        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "";
        const res = await fetch(`${baseUrl}/api/reviews/client/?lawyer_id=${lawyerId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        if (res.ok) {
          const data = await res.json();
          const reviews = Array.isArray(data) ? data : (data.results || []);
          setHasReviewed(reviews.length > 0);
        } else {
          setHasReviewed(false);
        }
      } catch (err) {
        console.error("Fehler beim Prüfen der Bewertung:", err);
        setHasReviewed(false);
      }
    };

    checkExistingReview();
  }, [role, lawyerId]);

  if (role !== "client") return null;
  if (hasReviewed === null) return null; // Așteptăm rezultatul verificării pentru a evita flash-ul de UI

  // Dacă a dat deja recenzie sau tocmai a trimis-o
  if (hasReviewed || submitted) {
    return (
      <div className="mt-10 pt-8 border-t border-neutral-200">
        <div className="flex flex-col items-center gap-3 py-10 px-6 bg-neutral-50 border border-neutral-200 rounded-2xl text-center">
          <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center">
            <Star className={`w-6 h-6 ${submitted ? "fill-emerald-500 text-emerald-500" : "fill-neutral-400 text-neutral-400"}`} />
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-800">
              {submitted ? "Die Bewertung wurde gesendet!" : "Sie haben diesen Anwalt bereits bewertet."}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              {submitted 
                ? "Sie wird nach der Freigabe im Profil angezeigt." 
                : "Sie können die Bewertung in Ihrem Konto ansehen und bearbeiten."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (rating === 0) { toast.error("Bitte vergeben Sie eine Bewertung (1–5 Sterne)."); return; }
    if (comment.trim() === "") { toast.error("Bitte schreiben Sie einen Kommentar."); return; }
    setSaving(true);
    try {
      await upsertDirectReview({ lawyer_id: lawyerId, rating, comment: comment.trim() });
      setSubmitted(true);
      toast.success("Die Bewertung wurde gesendet! Sie wird nach der Freigabe veröffentlicht.");
    } catch (err) {
      toast.error("Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-10 pt-8 border-t border-neutral-200">
      <div className="flex items-start gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center shrink-0">
          <PenLine className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-neutral-900">Haben Sie mit diesem Anwalt zusammengearbeitet?</h3>
          <p className="text-sm text-neutral-500 mt-0.5">Ihre Bewertung hilft anderen, die richtige Entscheidung zu treffen.</p>
        </div>
      </div>

      <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-5 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2.5">
            Ihre Bewertung
          </label>
          <StarRatingInput value={rating} onChange={setRating} />
          {rating > 0 && (
            <p className="text-xs text-neutral-500 mt-1.5">{RATING_LABELS[rating]}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2.5">
            Kommentar
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Beschreiben Sie Ihre Erfahrung: Professionalität, Kommunikation, Ergebnisse..."
            rows={4}
            className="w-full border border-neutral-200 bg-white rounded-xl px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition resize-none"
          />
          <p className="text-xs text-neutral-400 mt-1 text-right">{comment.length} Zeichen</p>
        </div>

        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={saving}
            className="bg-neutral-900 hover:bg-neutral-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl disabled:opacity-60 transition-colors"
          >
            {saving ? "Wird gesendet..." : "Bewertung senden"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function ReviewsSection({ reviews: reviewsProp, lawyerId }: Props) {
  const reviews: ReviewPublicItem[] = Array.isArray(reviewsProp)
    ? reviewsProp
    : Array.isArray((reviewsProp as any)?.results)
    ? (reviewsProp as any).results
    : [];

  const avgRating = computeAvgRating(reviews);
  const displayedReviews = reviews.slice(0, 4);
  const hasReviews = reviews.length > 0;

  return (
    <section className="space-y-6">

      {/* Summary bar sau empty state */}
      {hasReviews ? <RatingSummary reviews={reviews} /> : <EmptyState />}

      {hasReviews && (
        <>
          {/* Desktop: 2-col grid */}
          <div className="hidden md:grid md:grid-cols-2 gap-4">
            {displayedReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>

          {/* Mobile: scroll orizontal */}
          <div className="md:hidden -mx-4 px-4">
            <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide snap-x snap-mandatory">
              {displayedReviews.map((review) => (
                <div
                  key={review.id}
                  className="shrink-0 w-[80vw] max-w-75 snap-start border border-neutral-200 rounded-xl p-4 bg-white space-y-3"
                >
                  <StarRating rating={review.rating} />
                  <p className="text-sm text-placeholder leading-relaxed line-clamp-4">
                    {review.comment}
                  </p>
                  <div className="flex items-center gap-2 pt-2 border-t border-neutral-100">
                    <Avatar name={review.reviewer_name ?? ""} size="sm" />
                    <div>
                      <p className="text-xs font-semibold text-[#1a1a1a]">{review.reviewer_name}</p>
                      <p className="text-xs text-placeholder">{getReviewDate(review)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Buton "Vezi toate" — apare doar dacă sunt mai mult de 4 */}
          {reviews.length > 4 && (
            <>
              <div className="hidden md:block">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="rounded-xl border-neutral-300 text-[#1a1a1a] font-semibold px-6 py-5 hover:bg-neutral-50 hover:border-neutral-400 transition-colors"
                    >
                      Alle {reviews.length} Bewertungen anzeigen
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl h-[85vh] flex flex-col p-6">
                    <DialogHeader className="sr-only">
                      <DialogTitle>Alle Bewertungen</DialogTitle>
                    </DialogHeader>
                    <AllReviewsContent reviews={reviews} avgRating={avgRating} />
                  </DialogContent>
                </Dialog>
              </div>

              <div className="md:hidden">
                <Drawer>
                  <DrawerTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full rounded-xl border-neutral-300 text-[#1a1a1a] font-semibold py-5 hover:bg-neutral-50 transition-colors"
                    >
                      Alle Bewertungen anzeigen
                    </Button>
                  </DrawerTrigger>
                  <DrawerContent className="h-[90vh] px-6 pb-6">
                    <DrawerHeader className="px-0 pt-4 pb-2">
                      <DrawerTitle className="sr-only">Alle Bewertungen</DrawerTitle>
                    </DrawerHeader>
                    <AllReviewsContent reviews={reviews} avgRating={avgRating} />
                  </DrawerContent>
                </Drawer>
              </div>
            </>
          )}
        </>
      )}

      {/* Form recenzie directă — doar pentru clienți autentificați */}
      <DirectReviewForm lawyerId={lawyerId} />
    </section>
  );
}