// app/(site)/rechtsanwaelte/components/ActiveFiltersChips.tsx
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useMemo, useCallback, useTransition } from "react";
import type { PublicCategory } from "@/lib/services/lawyers/types";
import { buildListUrl, parseListSort } from "@/lib/url/build-list-url";
import { parseFilterSegmentsWithRegion } from "@/lib/url/parse-filters";

interface ActiveFiltersChipsProps {
  categoryLabels?: Map<string, string>;
  /**
   * Optional — needed to parse city slug back to original name
   * for rebuilding URL when removing category from path.
   */
  cities?: string[];
  taxonomyCategories?: PublicCategory[];
  /** Client-side listing controller. Falls back to Next navigation elsewhere. */
  onNavigate?: (url: string) => void;
  isLoading?: boolean;
}

const EXPERIENCE_LABELS: Record<string, string> = {
  "1-3": "1–3 Jahre",
  "3-5": "3–5 Jahre",
  "5-10": "5–10 Jahre",
  "10+": "10+ Jahre",
};

function CloseIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="#03431d"
      width="16"
      height="16"
      aria-hidden="true"
    >
      <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z" />
    </svg>
  );
}

export function ActiveFiltersChips({
  categoryLabels,
  cities = [],
  taxonomyCategories = [],
  onNavigate,
  isLoading = false,
}: ActiveFiltersChipsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const navigate = useCallback(
    (url: string) => {
      if (onNavigate) {
        onNavigate(url);
        return;
      }

      startTransition(() => {
        router.push(url, { scroll: false });
      });
    },
    [onNavigate, router]
  );

  // Build minimal taxonomy for parser
  const taxonomyForParse = useMemo(
    () => ({
      categories: taxonomyCategories,
      updated_at: null,
      popular: [],
    }),
    [taxonomyCategories]
  );

  // ✅ Parse current PATH state (city + category + subcategory)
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

  // Secondary filters from QUERY
  const languages = useMemo(() => searchParams.getAll("languages"), [searchParams]);
  const experience = useMemo(() => searchParams.get("experience"), [searchParams]);
  // Rating can be multi-valued (?rating=5&rating=4). Sort desc for stable display.
  const ratings = useMemo(
    () => searchParams.getAll("rating").slice().sort((a, b) => Number(b) - Number(a)),
    [searchParams]
  );
  const hasAny = useMemo(
    () =>
      languages.length > 0 ||
      !!pathState.categorySlug ||
      !!experience ||
      ratings.length > 0,
    [languages.length, pathState.categorySlug, experience, ratings.length]
  );

  // Helper: update query string, preserving pathname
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

  // Remove language (query)
  const removeLanguage = useCallback(
    (language: string) => {
      updateQuery((params) => {
        const all = params.getAll("languages");
        params.delete("languages");
        all.filter((l) => l !== language).forEach((l) => params.append("languages", l));
      });
    },
    [updateQuery]
  );

  // Remove experience (query)
  const clearExperience = useCallback(() => {
    updateQuery((params) => {
      params.delete("experience");
    });
  }, [updateQuery]);

  // Remove a single rating value (query) — preserves other ratings + scope
  const removeRating = useCallback(
    (stars: string) => {
      updateQuery((params) => {
        const all = params.getAll("rating");
        params.delete("rating");
        all.filter((r) => r !== stars).forEach((r) => params.append("rating", r));
      });
    },
    [updateQuery]
  );

  const ratingLabel = useCallback(
    (stars: string): string => (stars === "1" ? "1 Stern" : `${stars} Sterne`),
    []
  );

  // ✅ Remove category — rebuild PATH without it (preserve city + secondary)
  const removeCategory = useCallback(() => {
    const url = buildListUrl({
      city: pathState.regionSlug ? undefined : pathState.city,
      regionSlug: pathState.regionSlug,
      categorySlug: undefined, // ← removed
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

  // Resolve category label
  const activeCategoryChip = useMemo(() => {
    if (!pathState.categorySlug) return null;
    const label = categoryLabels?.get(pathState.categorySlug) || pathState.categorySlug;
    return { slug: pathState.categorySlug, label };
  }, [pathState.categorySlug, categoryLabels]);

  if (!hasAny) return null;

  return (
    <div className="lg:hidden bg-white px-4 pb-4">
      <div
        aria-busy={isPending || isLoading}
        className={`flex flex-wrap gap-2 ${isPending || isLoading ? "pointer-events-none" : ""}`}
      >
        {/* Languages (query) */}
        {languages.map((language) => (
          <FilterChip
            key={`lang-${language}`}
            label={language}
            onRemove={() => removeLanguage(language)}
            ariaLabel={`Filter entfernen: ${language}`}
          />
        ))}

        {/* Category (path) */}
        {activeCategoryChip && (
          <FilterChip
            key={`cat-${activeCategoryChip.slug}`}
            label={activeCategoryChip.label}
            onRemove={removeCategory}
            ariaLabel={`Filter entfernen: ${activeCategoryChip.label}`}
          />
        )}

        {/* Experience (query) */}
        {experience && EXPERIENCE_LABELS[experience] && (
          <FilterChip
            key="exp"
            label={EXPERIENCE_LABELS[experience]}
            onRemove={clearExperience}
            ariaLabel={`Filter entfernen: ${EXPERIENCE_LABELS[experience]}`}
          />
        )}

        {/* Rating (query, multi-valued) */}
        {ratings.map((stars) => (
          <FilterChip
            key={`rating-${stars}`}
            label={ratingLabel(stars)}
            onRemove={() => removeRating(stars)}
            ariaLabel={`Filter entfernen: ${ratingLabel(stars)}`}
          />
        ))}
      </div>
    </div>
  );
}

interface FilterChipProps {
  label: string;
  onRemove: () => void;
  ariaLabel: string;
}

function FilterChip({ label, onRemove, ariaLabel }: FilterChipProps) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-medium bg-filterbg border-border-filter text-border-filter transition-all duration-150 ease-in-out active:scale-95 hover:bg-[#d4f7e0] focus:outline-none focus:ring-2 focus:ring-border-filter focus:ring-offset-2"
      aria-label={ariaLabel}
    >
      <span className="text-border-filter">{label}</span>
      <CloseIcon />
    </button>
  );
}
