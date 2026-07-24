// app/(site)/rechtsanwaelte/components/MobileFilterBar.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { SortMobileModal } from "./SortMobileModal";
import { FilterMobileModal } from "./FilterMobileModal";
import type { FilterStats, PublicCategory } from "@/lib/services/lawyers/types";

interface MobileFilterBarProps {
  filterStats?: FilterStats & { cities?: string[] };
  totalCount?: number;
  /** ✅ Pass through to FilterMobileModal so it can handle categories via path */
  taxonomyCategories?: PublicCategory[];
  onNavigate?: (url: string) => void;
  isLoading?: boolean;
}

export function MobileFilterBar({
  filterStats,
  totalCount,
  taxonomyCategories = [],
  onNavigate,
  isLoading = false,
}: MobileFilterBarProps) {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const stickySentinelRef = useRef<HTMLDivElement>(null);
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    const sentinel = stickySentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsSticky(!entry.isIntersecting),
      { threshold: 0 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={stickySentinelRef} aria-hidden="true" className="h-px -mb-px" />
      <div
        className={`lg:hidden sticky mb-2 top-0 py-2 z-40 bg-white transition-[box-shadow,border-color] duration-200 ${
          isSticky ? "shadow-sticky border-b border-border-light" : "border-b border-transparent"
        }`}
      >
        <div className="flex">
          {/* Sort Button */}
          <button
            className="flex-1 flex py-1.5 items-center justify-center gap-2 hover:bg-gray-50 active:bg-gray-100 transition-colors"
            type="button"
            onClick={() => setIsSortOpen(true)}
            aria-label="Sortieren"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M10.28 15.22a.75.75 0 0 1 0 1.06l-4.5 4.5a.8.8 0 0 1-.24.16.73.73 0 0 1-.58 0 .8.8 0 0 1-.24-.16l-4.5-4.5a.75.75 0 1 1 1.06-1.06l3.22 3.22V3.75a.75.75 0 0 1 1.5 0v14.69l3.22-3.22a.75.75 0 0 1 1.06 0m13.5-7.5-4.5-4.5a.8.8 0 0 0-.28-.16.73.73 0 0 0-.58 0 .8.8 0 0 0-.24.16l-4.5 4.5a.75.75 0 1 0 1.06 1.06L18 5.56v14.69a.75.75 0 0 0 1.5 0V5.56l3.22 3.22a.75.75 0 0 0 1.06 0 .75.75 0 0 0 0-1.06" />
            </svg>
            <span className="text-sm font-medium text-text-primary">Sortieren</span>
          </button>

          {/* Filter Button */}
          <button
            className="flex-1 flex py-1.5 items-center justify-center gap-2 hover:bg-gray-50 active:bg-gray-100 transition-colors"
            type="button"
            onClick={() => setIsFilterOpen(true)}
            aria-label="Filter öffnen"
          >
            <svg
              viewBox="0 0 32 32"
              aria-hidden="true"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M7 16H3m26 0H15M29 6h-4m-8 0H3m26 20h-4M7 16a4 4 0 1 0 8 0 4 4 0 0 0-8 0zM17 6a4 4 0 1 0 8 0 4 4 0 0 0-8 0zm0 20a4 4 0 1 0 8 0 4 4 0 0 0-8 0zm0 0H3" />
            </svg>
            <span className="text-sm font-medium text-text-primary">Filter</span>
          </button>
        </div>
      </div>

      <SortMobileModal
        isOpen={isSortOpen}
        onClose={() => setIsSortOpen(false)}
        onNavigate={onNavigate}
      />

      <FilterMobileModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filterStats={filterStats}
        totalCount={totalCount}
        taxonomyCategories={taxonomyCategories}
        onNavigate={onNavigate}
        isLoading={isLoading}
      />
    </>
  );
}
