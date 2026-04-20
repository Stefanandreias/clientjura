// app/(site)/avocati/components/TopBar.tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import type { PublicCategory } from "@/lib/services/lawyers/types";

type TopBarProps = {
  title: string;
  resultCount: number;
  currentSort?: string;
  city?: string;
  categories?: PublicCategory[]; // ✅ OPTIMIZARE: primim de la părinte
};

export function TopBar({ 
  title, 
  resultCount, 
  currentSort, 
  city,
  categories = [] 
}: TopBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // --- Extract params ---
  const selectedLanguages = searchParams.getAll("languages");
  const selectedCategorySlugs = searchParams.getAll("category");
  const selectedExperience = searchParams.get("experience");

  // ✅ OPTIMIZARE: Memoizare labels și display values
  const getExperienceLabel = useCallback((range: string): string => {
    const labels: Record<string, string> = {
      "1-3": "1–3 Jahre",
      "3-5": "3–5 Jahre",
      "5-10": "5–10 Jahre",
      "10+": "10+ Jahre",
    };
    return labels[range] || range;
  }, []);

  const displayTitle = useMemo(() => {
    return city 
      ? `${city}: ${resultCount.toLocaleString("de-AT")} ${
          resultCount === 1 ? "Anwalt wurde gefunden" : "Anwälte wurden gefunden"
        }`
      : `Anwälte: ${resultCount.toLocaleString("de-AT")} Ergebnis${
          resultCount === 1 ? "" : "se"
        }`;
  }, [city, resultCount]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ OPTIMIZARE: useCallback pentru toate handlers
  const handleSortChange = useCallback((sort: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (sort === "relevance") {
      params.delete("sort");
    } else {
      params.set("sort", sort);
    }
    
    params.delete("page");
    setIsDropdownOpen(false);

    router.push(`?${params.toString()}`, { scroll: false });
  }, [searchParams, router]);

  const handleRemoveLanguage = useCallback((language: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const allLanguages = params.getAll("languages");
    
    params.delete("languages");
    allLanguages
      .filter((lang) => lang !== language)
      .forEach((lang) => params.append("languages", lang));
    
    params.delete("page");
    router.push(`?${params.toString()}`, { scroll: false });
  }, [searchParams, router]);

  const handleRemoveCategory = useCallback((slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const allCategories = params.getAll("category");

    params.delete("category");
    allCategories
      .filter((c) => c !== slug)
      .forEach((c) => params.append("category", c));

    params.delete("category_id");
    params.delete("subcategory");
    params.delete("subcategory_id");

    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `?${qs}` : "?", { scroll: false });
  }, [searchParams, router]);

  const handleRemoveExperience = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("experience");
    params.delete("page");
    router.push(`?${params.toString()}`, { scroll: false });
  }, [searchParams, router]);

  // ✅ OPTIMIZARE: Memoizare sort label și options
  const sortLabel = useMemo(() => {
    return currentSort === "price_from" ? "Preis aufsteigend" :
           currentSort === "-price_from" ? "Preis absteigend" :
           "Relevanz";
  }, [currentSort]);

  const sortOptions = useMemo(() => [
    { value: "relevance", label: "Relevanz" },
    { value: "price_from", label: "Preis aufsteigend" },
    { value: "-price_from", label: "Preis absteigend" },
  ], []);

  // ✅ OPTIMIZARE: Memoizare active badges
  const activeCategoryBadges = useMemo(() =>
    categories.filter(
      (cat) => cat.slug && selectedCategorySlugs.includes(cat.slug)
    ),
    [categories, selectedCategorySlugs]
  );

  return (
    <div className="hidden lg:block bg-white mb-4">
      {/* Header Section - Dynamic H1 */}
      <div className="mb-2">
        <h1 className="text-xl font-bold text-fg">{displayTitle}</h1>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Sort Dropdown Button */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="inline-flex items-center gap-3 bg-white border border-input-border rounded-full px-4 py-2 text-sm font-medium text-fg hover:bg-[#f6f6f6] transition-all"
            aria-label="Sortierung ändern"
            aria-expanded={isDropdownOpen}
            aria-haspopup="true"
          >
            {/* Left Icon - Sort Arrows */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px" data-rtl-flip="true">
              <path d="M10.28 15.22a.75.75 0 0 1 0 1.06l-4.5 4.5a.8.8 0 0 1-.24.16.73.73 0 0 1-.58 0 .8.8 0 0 1-.24-.16l-4.5-4.5a.75.75 0 1 1 1.06-1.06l3.22 3.22V3.75a.75.75 0 0 1 1.5 0v14.69l3.22-3.22a.75.75 0 0 1 1.06 0m13.5-7.5-4.5-4.5a.8.8 0 0 0-.28-.16.73.73 0 0 0-.58 0 .8.8 0 0 0-.24.16l-4.5 4.5a.75.75 0 1 0 1.06 1.06L18 5.56v14.69a.75.75 0 0 0 1.5 0V5.56l3.22 3.22a.75.75 0 0 0 1.06 0 .75.75 0 0 0 0-1.06"></path>
            </svg>
            <span>Sortieren nach: {sortLabel}</span>
            
            {/* Right Icon - Chevron/Diamond */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px">
              <path d="M12 20.09a1.24 1.24 0 0 1-.88-.36L6 14.61a.75.75 0 1 1 1.06-1.06L12 18.49l4.94-4.94A.75.75 0 0 1 18 14.61l-5.12 5.12a1.24 1.24 0 0 1-.88.36m6-9.46a.75.75 0 0 0 0-1.06l-5.12-5.11a1.24 1.24 0 0 0-1.754-.006l-.006.006L6 9.57a.75.75 0 0 0 0 1.06.74.74 0 0 0 1.06 0L12 5.7l4.94 4.93a.73.73 0 0 0 .53.22c.2 0 .39-.078.53-.22"></path>
            </svg>
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div 
              className="absolute top-full left-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-50"
              role="menu"
              aria-orientation="vertical"
            >
              {sortOptions.map((option) => {
                const isActive =
                  (option.value === "relevance" && !currentSort) ||
                  option.value === currentSort;

                return (
                  <button
                    key={option.value}
                    onClick={() => handleSortChange(option.value)}
                    className={`w-full text-left px-4 py-3 hover:bg-gray-100 text-sm transition-colors ${
                      isActive
                        ? "bg-gray-50 text-fg font-medium"
                        : "text-fg hover:bg-gray-50"
                    }`}
                    role="menuitem"
                    aria-current={isActive ? "true" : undefined}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Filter Badges - Languages */}
        {selectedLanguages.map((language) => (
          <button
            key={language}
            onClick={() => handleRemoveLanguage(language)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-filterbg border border-border-filter text-border-filter text-sm font-medium rounded-full hover:bg-filterbg transition-colors group"
            aria-label={`Filter entfernen: ${language}`}
          >
            <span>{language}</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px" fill="currentColor">
              <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z"></path>
            </svg>
          </button>
        ))}

        {/* Active Filter Badges - Categories */}
        {activeCategoryBadges.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleRemoveCategory(cat.slug as string)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-filterbg border border-border-filter text-border-filter text-sm font-medium rounded-full hover:bg-filterbg transition-colors group"
            aria-label={`Filter entfernen: ${cat.title}`}
          >
            <span>{cat.title}</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px" fill="currentColor">
              <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z"></path>
            </svg>
          </button>
        ))}

        {/* ✅ Active Filter Badge - Experience */}
        {selectedExperience && (
          <button
            onClick={handleRemoveExperience}
            className="inline-flex items-center gap-2 px-4 py-2 bg-filterbg border border-border-filter text-border-filter text-sm font-medium rounded-full hover:bg-filterbg transition-colors group"
            aria-label={`Filter entfernen: ${getExperienceLabel(selectedExperience)}`}
          >
            <span>{getExperienceLabel(selectedExperience)}</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px" fill="currentColor">
              <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z"></path>
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}