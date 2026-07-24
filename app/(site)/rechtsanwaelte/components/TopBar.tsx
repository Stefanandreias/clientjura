// app/(site)/rechtsanwaelte/components/TopBar.tsx
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import type { PublicCategory } from "@/lib/services/lawyers/types";
import { buildListUrl, parseListSort } from "@/lib/url/build-list-url";
import { parseFilterSegmentsWithRegion } from "@/lib/url/parse-filters";
import { CommissionNoticeBanner } from "./CommissionNoticeBanner";

type TopBarProps = {
  title: string;
  resultCount: number;
  currentSort?: string;
  city?: string;
  categories?: PublicCategory[];
  /** Cities list — needed to resolve city slug from path */
  cities?: string[];
  /** Client-side listing controller. Falls back to Next navigation elsewhere. */
  onNavigate?: (url: string) => void;
  isLoading?: boolean;
};

export function TopBar({
  resultCount,
  currentSort,
  city,
  categories = [],
  cities = [],
  onNavigate,
  isLoading = false,
}: TopBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navigate = useCallback(
    (url: string) => {
      if (onNavigate) {
        onNavigate(url);
        return;
      }

      router.push(url, { scroll: false });
    },
    [onNavigate, router]
  );

  // ─── Parse PATH state (city + active category) ───
  const taxonomyForParse = useMemo(
    () => ({
      categories,
      updated_at: null,
      popular: [],
    }),
    [categories]
  );

  const pathState = useMemo(() => {
    if (!pathname) return { regionSlug: undefined, city: undefined, categorySlug: undefined };
    const segments = pathname
      .replace(/^\/rechtsanwaelte\/?/, "")
      .split("/")
      .filter(Boolean);
    const parsed = parseFilterSegmentsWithRegion(segments, taxonomyForParse, cities);
    return {
      regionSlug: parsed.regionSlug,
      city: parsed.city,
      categorySlug: parsed.categorySlug,
    };
  }, [pathname, taxonomyForParse, cities]);

  // ─── Secondary filters from query ───
  const selectedLanguages = searchParams.getAll("languages");
  const selectedExperience = searchParams.get("experience");
  // Rating can be multi-valued (?rating=5&rating=4). Sort desc for stable display.
  const selectedRatings = useMemo(
    () => searchParams.getAll("rating").slice().sort((a, b) => Number(b) - Number(a)),
    [searchParams]
  );
  const getRatingLabel = useCallback(
    (stars: string): string => (stars === "1" ? "1 Stern" : `${stars} Sterne`),
    []
  );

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
      : `Anwälte: ${resultCount.toLocaleString("de-AT")} ${
          resultCount === 1 ? "Ergebnis" : "Ergebnisse"
        }`;
  }, [city, resultCount]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ─── Helper: update query, preserving pathname ───
  const updateQuery = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      updater(params);
      params.delete("page");

      const qs = params.toString();
      const url = qs ? `${pathname}?${qs}` : pathname;

      navigate(url);
    },
    [searchParams, pathname, navigate]
  );

  // ─── Sort (query) ───
  const handleSortChange = useCallback(
    (sort: string) => {
      updateQuery((params) => {
        if (sort === "relevance") params.delete("sort");
        else params.set("sort", sort);
      });
      setIsDropdownOpen(false);
    },
    [updateQuery]
  );

  // ─── Remove language (query) ───
  const handleRemoveLanguage = useCallback(
    (language: string) => {
      updateQuery((params) => {
        const all = params.getAll("languages");
        params.delete("languages");
        all.filter((lang) => lang !== language).forEach((lang) => params.append("languages", lang));
      });
    },
    [updateQuery]
  );

  // ─── Remove category (PATH) — rebuild URL ───
  const handleRemoveCategory = useCallback(() => {
    const url = buildListUrl({
      city: pathState.regionSlug ? undefined : pathState.city,
      regionSlug: pathState.regionSlug,
      categorySlug: undefined,
      rating: searchParams.getAll("rating"),
      languages: searchParams.getAll("languages").length > 0
        ? searchParams.getAll("languages")
        : searchParams.get("languages")?.split(",").filter(Boolean),
      experience: searchParams.get("experience") || undefined,
      onlinePriceMin: searchParams.get("online_price_min") || undefined,
      onlinePriceMax: searchParams.get("online_price_max") || undefined,
      sort: parseListSort(searchParams.get("sort")),
    });

    navigate(url);
  }, [pathState.regionSlug, pathState.city, searchParams, navigate]);

  // ─── Remove experience (query) ───
  const handleRemoveExperience = useCallback(() => {
    updateQuery((params) => {
      params.delete("experience");
    });
  }, [updateQuery]);

  // ─── Remove a single rating value (query) — preserves other ratings + scope ───
  const handleRemoveRating = useCallback(
    (stars: string) => {
      updateQuery((params) => {
        const all = params.getAll("rating");
        params.delete("rating");
        all.filter((r) => r !== stars).forEach((r) => params.append("rating", r));
      });
    },
    [updateQuery]
  );

  const sortLabel = useMemo(() => {
    return currentSort === "price_from"
      ? "Preis aufsteigend"
      : currentSort === "-price_from"
        ? "Preis absteigend"
        : "Relevanz";
  }, [currentSort]);

  const sortOptions = useMemo(
    () => [
      { value: "relevance", label: "Relevanz" },
      { value: "price_from", label: "Preis aufsteigend" },
      { value: "-price_from", label: "Preis absteigend" },
    ],
    []
  );

  // Active category badge (resolved from path)
  const activeCategoryBadge = useMemo(() => {
    if (!pathState.categorySlug) return null;
    const cat = categories.find((c) => c.slug === pathState.categorySlug);
    return cat ? { id: cat.id, title: cat.title, slug: cat.slug } : null;
  }, [pathState.categorySlug, categories]);

  return (
    <div
      className={`hidden lg:block bg-white mb-4 ${isLoading ? "pointer-events-none" : ""}`}
      aria-busy={isLoading}
    >
      <div className="mb-2">
        <h1 className="text-xl font-bold text-fg">{displayTitle}</h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Sort dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="inline-flex items-center gap-3 bg-white border border-input-border rounded-full px-4 py-2 text-sm font-medium text-fg hover:bg-[#f6f6f6] transition-all"
            aria-label="Sortierung ändern"
            aria-expanded={isDropdownOpen}
            aria-haspopup="true"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="16px"
              data-rtl-flip="true"
            >
              <path d="M10.28 15.22a.75.75 0 0 1 0 1.06l-4.5 4.5a.8.8 0 0 1-.24.16.73.73 0 0 1-.58 0 .8.8 0 0 1-.24-.16l-4.5-4.5a.75.75 0 1 1 1.06-1.06l3.22 3.22V3.75a.75.75 0 0 1 1.5 0v14.69l3.22-3.22a.75.75 0 0 1 1.06 0m13.5-7.5-4.5-4.5a.8.8 0 0 0-.28-.16.73.73 0 0 0-.58 0 .8.8 0 0 0-.24.16l-4.5 4.5a.75.75 0 1 0 1.06 1.06L18 5.56v14.69a.75.75 0 0 0 1.5 0V5.56l3.22 3.22a.75.75 0 0 0 1.06 0 .75.75 0 0 0 0-1.06" />
            </svg>
            <span>Sortieren nach: {sortLabel}</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px">
              <path d="M12 20.09a1.24 1.24 0 0 1-.88-.36L6 14.61a.75.75 0 1 1 1.06-1.06L12 18.49l4.94-4.94A.75.75 0 0 1 18 14.61l-5.12 5.12a1.24 1.24 0 0 1-.88.36m6-9.46a.75.75 0 0 0 0-1.06l-5.12-5.11a1.24 1.24 0 0 0-1.754-.006l-.006.006L6 9.57a.75.75 0 0 0 0 1.06.74.74 0 0 0 1.06 0L12 5.7l4.94 4.93a.73.73 0 0 0 .53.22c.2 0 .39-.078.53-.22" />
            </svg>
          </button>

          {isDropdownOpen && (
            <div
              className="absolute top-full left-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-50"
              role="menu"
              aria-orientation="vertical"
            >
              {sortOptions.map((option) => {
                const isActive =
                  (option.value === "relevance" && !currentSort) || option.value === currentSort;

                return (
                  <button
                    key={option.value}
                    onClick={() => handleSortChange(option.value)}
                    className={`w-full text-left px-4 py-3 hover:bg-gray-100 text-sm transition-colors ${
                      isActive ? "bg-gray-50 text-fg font-medium" : "text-fg hover:bg-gray-50"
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

        {/* Languages badges (query) */}
        {selectedLanguages.map((language) => (
          <button
            key={language}
            onClick={() => handleRemoveLanguage(language)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-filterbg border border-border-filter text-border-filter text-sm font-medium rounded-full hover:bg-filterbg transition-colors group"
            aria-label={`Filter entfernen: ${language}`}
          >
            <span>{language}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="16px"
              fill="currentColor"
            >
              <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z" />
            </svg>
          </button>
        ))}

        {/* Active category badge (path) */}
        {activeCategoryBadge && (
          <button
            key={activeCategoryBadge.id}
            onClick={handleRemoveCategory}
            className="inline-flex items-center gap-2 px-4 py-2 bg-filterbg border border-border-filter text-border-filter text-sm font-medium rounded-full hover:bg-filterbg transition-colors group"
            aria-label={`Filter entfernen: ${activeCategoryBadge.title}`}
          >
            <span>{activeCategoryBadge.title}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="16px"
              fill="currentColor"
            >
              <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z" />
            </svg>
          </button>
        )}

        {/* Experience badge (query) */}
        {selectedExperience && (
          <button
            onClick={handleRemoveExperience}
            className="inline-flex items-center gap-2 px-4 py-2 bg-filterbg border border-border-filter text-border-filter text-sm font-medium rounded-full hover:bg-filterbg transition-colors group"
            aria-label={`Filter entfernen: ${getExperienceLabel(selectedExperience)}`}
          >
            <span>{getExperienceLabel(selectedExperience)}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="16px"
              fill="currentColor"
            >
              <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z" />
            </svg>
          </button>
        )}

        {/* Rating badges (query, multi-valued) */}
        {selectedRatings.map((stars) => (
          <button
            key={`rating-${stars}`}
            onClick={() => handleRemoveRating(stars)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-filterbg border border-border-filter text-border-filter text-sm font-medium rounded-full hover:bg-filterbg transition-colors group"
            aria-label={`Filter entfernen: ${getRatingLabel(stars)}`}
          >
            <span>{getRatingLabel(stars)}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="16px"
              fill="currentColor"
            >
              <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z" />
            </svg>
          </button>
        ))}
      </div>

      <CommissionNoticeBanner />
    </div>
  );
}
