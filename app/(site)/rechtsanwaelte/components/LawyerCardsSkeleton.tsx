"use client";

// LawyerCardSkeleton — preserves the layout of a LawyerCard while results load.
//
// Layout responsive:
//   - Mobile (< lg): flex-row → image stânga (37.5w x min-h-50), content dreapta
//   - Desktop (lg+): flex-col → image sus (full width x h-40), content jos
//
// Match exact cu zonele din LawyerCard:
//   1. Image (avatar)
//   2. Header (name + verified badge)
//   3. Address line (cu pin icon)
//   4. Specialization tags (pills)
//   5. Rating (star + score + count)
//   6. Footer (Erfahrung | Beratung — 2 coloane cu separator)

/** Booking-inspired placeholder with a deliberately subtle loading sweep. */
function SkeletonBox({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden bg-[#E6E6E6] border border-[#8A8A8A] rounded-[2px] ${className}`}
      aria-hidden="true"
    >
      <span
        className="pointer-events-none absolute inset-y-0 left-0 w-[70%] -translate-x-full bg-linear-to-r from-transparent via-white/20 to-transparent animate-shimmer"
      />
    </div>
  );
}

/**
 * Skeleton for a single LawyerCard — matches real layout 1:1.
 */
export function LawyerCardSkeleton() {
  return (
    <li
      className="bg-white md:rounded-xl overflow-hidden border-y md:border border-y-border-light md:border-border-light
                 flex flex-row lg:flex-col max-h-full"
    >
      {/* IMAGE — exact same dimensions as real card */}
      <div className="relative shrink-0 w-37.5 h-auto min-h-50 lg:w-full lg:h-40 lg:min-h-0 py-2 pl-2 lg:p-0">
        <SkeletonBox className="w-full h-full" />
      </div>

      {/* CONTENT */}
      <div className="flex-1 p-3 flex flex-col min-h-0 lg:flex-none">
        {/* Header: Name + verified icon */}
        <div className="flex items-center gap-2 mb-1">
          <SkeletonBox className="h-5 w-32 lg:w-40" />
          <SkeletonBox className="h-[18px] w-[18px] lg:h-5 lg:w-5 shrink-0" />
        </div>

        {/* Address line with pin icon */}
        <div className="flex items-center gap-1 mb-2 md:pb-2 md:border-b border-border-light">
          <SkeletonBox className="h-3.5 w-3.5 shrink-0" />
          <SkeletonBox className="h-3 w-28 lg:w-36" />
        </div>

        {/* Specialization pills + rating */}
        <div className="mb-1 lg:mb-4">
          {/* Specialization pills (3 mobile / 2 desktop + counter) */}
          <div className="flex items-center gap-1.5 flex-wrap mb-2">
            <SkeletonBox className="h-6 w-20" />
            <SkeletonBox className="h-6 w-24" />
            <SkeletonBox className="h-6 w-16 lg:hidden" />
            <SkeletonBox className="h-6 w-6 hidden lg:inline-flex" />
          </div>

          {/* Rating: star + score + reviews count */}
          <div className="flex items-center gap-2">
            <SkeletonBox className="h-4 w-4 shrink-0" />
            <SkeletonBox className="h-4 w-8" />
            <SkeletonBox className="h-3 w-24" />
          </div>
        </div>

        {/* Footer: Erfahrung | Beratung */}
        <div className="flex justify-around items-center mt-auto gap-2 lg:gap-0">
          {/* Erfahrung column */}
          <div className="flex flex-col items-center p-1.5 lg:p-2 gap-0.5 flex-1">
          <SkeletonBox className="h-[18px] w-[18px] lg:h-5 lg:w-5" />
            <SkeletonBox className="h-3 w-14" />
            <SkeletonBox className="h-4 w-12" />
          </div>

          {/* Vertical separator (matches real) */}
          <div className="h-8 lg:h-10 w-px bg-[#8A8A8A]" aria-hidden="true" />

          {/* Beratung column */}
          <div className="flex flex-col items-center p-1.5 lg:p-2 gap-0.5 flex-1">
          <SkeletonBox className="h-[18px] w-[18px] lg:h-5 lg:w-5" />
            <SkeletonBox className="h-3 w-14" />
            <SkeletonBox className="h-4 w-10" />
          </div>
        </div>
      </div>
    </li>
  );
}

/**
 * Grid wrapper — same column setup as the real list.
 * Use when you need multiple skeletons at once.
 */
export function LawyerListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="grid grid-cols-1 lg:grid-cols-3 gap-4" role="status" aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <LawyerCardSkeleton key={i} />
      ))}
      <li className="sr-only">Suchergebnisse werden geladen.</li>
    </ul>
  );
}
