// app/(site)/avocati/components/MobileFilterBar.tsx
"use client";

import { useState } from "react";
import { SortMobileModal } from "./SortMobileModal";
import { FilterMobileModal } from "./FilterMobileModal";

interface MobileFilterBarProps {
  filterStats?: any;      // același shape ca în FilterMobileModal
  totalCount?: number;
}

export function MobileFilterBar({ filterStats, totalCount }: MobileFilterBarProps) {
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
          >
            {/* ... iconul tău de sortare ... */}
            <span className="text-sm font-medium text-text-primary">
              Sortieren
            </span>
          </button>

          {/* Filter Button */}
          <button
            className="flex-1 flex py-1.5 items-center justify-center gap-2 hover:bg-gray-50 active:bg-gray-100 transition-colors"
            type="button"
            onClick={() => setIsFilterOpen(true)}
          >
            {/* ... iconul tău de filtre ... */}
            <span className="text-sm font-medium text-text-primary">
              Filter
            </span>
          </button>
        </div>
      </div>

      <SortMobileModal
        isOpen={isSortOpen}
        onClose={() => setIsSortOpen(false)}
      />

      <FilterMobileModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filterStats={filterStats}
        totalCount={totalCount}
      />
    </>
  );
}