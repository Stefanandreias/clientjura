// app/(site)/rechtsanwaelte/components/MobileFilterBar.tsx
"use client";

import { useState } from "react";
import { SortMobileModal } from "./SortMobileModal";
import { FilterMobileModal } from "./FilterMobileModal";
import type { PublicCategory } from "@/lib/services/lawyers/types";

interface MobileFilterBarProps {
  filterStats?: any;
  totalCount?: number;
  /** ✅ Pass through to FilterMobileModal so it can handle categories via path */
  taxonomyCategories?: PublicCategory[];
}

export function MobileFilterBar({
  filterStats,
  totalCount,
  taxonomyCategories = [],
}: MobileFilterBarProps) {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  return (
    <>
      <div className="lg:hidden sticky mb-4 top-0 py-2 z-40 shadow-sticky bg-white border-b border-border-light">
        <div className="flex">
          {/* Sort Button */}
          <button
            className="flex-1 flex py-1.5 items-center justify-center gap-2 hover:bg-gray-50 active:bg-gray-100 transition-colors"
            type="button"
            onClick={() => setIsSortOpen(true)}
            aria-label="Sortieren"
          >
            <span className="text-sm font-medium text-text-primary">Sortieren</span>
          </button>

          {/* Filter Button */}
          <button
            className="flex-1 flex py-1.5 items-center justify-center gap-2 hover:bg-gray-50 active:bg-gray-100 transition-colors"
            type="button"
            onClick={() => setIsFilterOpen(true)}
            aria-label="Filter öffnen"
          >
            <span className="text-sm font-medium text-text-primary">Filter</span>
          </button>
        </div>
      </div>

      <SortMobileModal isOpen={isSortOpen} onClose={() => setIsSortOpen(false)} />

      <FilterMobileModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filterStats={filterStats}
        totalCount={totalCount}
        taxonomyCategories={taxonomyCategories}
      />
    </>
  );
}