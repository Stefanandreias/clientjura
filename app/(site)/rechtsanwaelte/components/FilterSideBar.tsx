// app/(site)/rechtsanwaelte/components/FilterSidebar.tsx
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition, useMemo, useState, useCallback } from "react";
import type { OnlinePriceStats, PublicCategory } from "@/lib/services/lawyers/types";
import { buildListUrl, parseListSort } from "@/lib/url/build-list-url";
import { parseFilterSegmentsWithRegion } from "@/lib/url/parse-filters";
import { PriceSlider } from "./PriceSlider";

// Backend types
interface Language {
  id: number;
  name: string;
  icon_url: string | null;
  lawyer_count: number;
}

interface CategoryStats {
  id: string;
  title: string;
  slug: string;
  lawyer_count: number;
}

interface ExperienceRange {
  range: string;
  label: string;
  lawyer_count: number;
}

interface RatingStat {
  stars: number;
  lawyer_count: number;
}

interface FilterStats {
  languages: Language[];
  categories: CategoryStats[];
  experience: ExperienceRange[];
  ratings?: RatingStat[];
  cities?: string[];
  online_price?: OnlinePriceStats | null;
}

interface FilterSidebarProps {
  filterStats?: FilterStats;
  categories?: PublicCategory[];
  /** Client-side listing controller. Falls back to Next navigation elsewhere. */
  onNavigate?: (url: string) => void;
  /** Keeps controls stable while the result grid loads the next response. */
  isLoading?: boolean;
}

const AVAILABLE_EXPERIENCE = [
  { range: "1-3", label: "1–3 Jahre" },
  { range: "3-5", label: "3–5 Jahre" },
  { range: "5-10", label: "5–10 Jahre" },
  { range: "10+", label: "Mehr als 10 Jahre" },
] as const;

const AVAILABLE_REVIEWS = [
  { stars: 5, label: "5 Sterne" },
  { stars: 4, label: "4 Sterne" },
  { stars: 3, label: "3 Sterne" },
  { stars: 2, label: "2 Sterne" },
  { stars: 1, label: "1 Stern" },
] as const;

const CATEGORIES_VISIBLE_LIMIT = 6;

function parseOnlinePriceParam(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined;

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export function FilterSidebar({
  filterStats,
  categories = [],
  onNavigate,
  isLoading = false,
}: FilterSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(false);
  const onlinePrice = filterStats?.online_price ?? null;
  const selectedOnlinePriceMin = useMemo(
    () => parseOnlinePriceParam(searchParams.get("online_price_min")),
    [searchParams]
  );
  const selectedOnlinePriceMax = useMemo(
    () => parseOnlinePriceParam(searchParams.get("online_price_max")),
    [searchParams]
  );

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

  // ✅ Build a minimal taxonomy + cities for parsing the current URL state
  const taxonomyForParse = useMemo(
    () => ({
      categories: categories.map((c) => ({
        id: c.id,
        title: c.title,
        slug: c.slug,
        subcategories: c.subcategories,
      })),
      updated_at: null,
      popular: [],
    }),
    [categories]
  );

  const cities = useMemo(() => filterStats?.cities ?? [], [filterStats?.cities]);

  // ✅ Parse current path to extract city + active category from URL
  const currentState = useMemo(() => {
    if (!pathname)
      return { regionSlug: undefined, city: undefined, categorySlug: undefined, subcategorySlug: undefined };

    // Strip "/rechtsanwaelte/" prefix and split into segments
    const segments = pathname
      .replace(/^\/rechtsanwaelte\/?/, "")
      .split("/")
      .filter(Boolean);

    const parsed = parseFilterSegmentsWithRegion(segments, taxonomyForParse, cities);

    return {
      regionSlug: parsed.regionSlug,
      city: parsed.city,
      categorySlug: parsed.categorySlug,
      subcategorySlug: parsed.subcategorySlug,
    };
  }, [pathname, taxonomyForParse, cities]);

  // ─────────────────────────────────────────────────────────────────────────
  // 🔄 PRIMARY FILTER: Category — changes the PATH
  // ─────────────────────────────────────────────────────────────────────────
  const handleCategoryToggle = useCallback(
    (slug: string) => {
      // Toggle: if same category clicked → remove it from path
      const newCategorySlug = currentState.categorySlug === slug ? undefined : slug;

      // Build URL preserving city/region scope + secondary query filters
      const url = buildListUrl({
        city: currentState.regionSlug ? undefined : currentState.city,
        regionSlug: currentState.regionSlug,
        categorySlug: newCategorySlug,
        // Preserve secondary filters from current query string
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
    },
    [currentState.regionSlug, currentState.city, currentState.categorySlug, searchParams, navigate]
  );

  // ─────────────────────────────────────────────────────────────────────────
  // 🔍 SECONDARY FILTERS: Languages, Experience, Rating — change QUERY only
  // (preserve current pathname!)
  // ─────────────────────────────────────────────────────────────────────────

  const updateQuery = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      updater(params);
      params.delete("page"); // reset pagination on filter change

      const qs = params.toString();
      const url = qs ? `${pathname}?${qs}` : pathname;

      navigate(url);
    },
    [searchParams, pathname, navigate]
  );

  const handleLanguageToggle = useCallback(
    (languageName: string) => {
      updateQuery((params) => {
        const current = params.getAll("languages");
        params.delete("languages");
        if (current.includes(languageName)) {
          current.filter((l) => l !== languageName).forEach((l) => params.append("languages", l));
        } else {
          [...current, languageName].forEach((l) => params.append("languages", l));
        }
      });
    },
    [updateQuery]
  );

  const handleExperienceToggle = useCallback(
    (range: string) => {
      updateQuery((params) => {
        const current = params.get("experience");
        if (current === range) params.delete("experience");
        else params.set("experience", range);
      });
    },
    [updateQuery]
  );

  const handleRatingToggle = useCallback(
    (stars: number) => {
      updateQuery((params) => {
        const current = params.getAll("rating");
        const str = String(stars);
        params.delete("rating");
        if (current.includes(str)) {
          current.filter((r) => r !== str).forEach((r) => params.append("rating", r));
        } else {
          [...current, str].forEach((r) => params.append("rating", r));
        }
      });
    },
    [updateQuery]
  );

  const handleOnlinePriceCommit = useCallback(
    (min: number, max: number) => {
      if (!onlinePrice) return;

      updateQuery((params) => {
        if (min <= onlinePrice.min) params.delete("online_price_min");
        else params.set("online_price_min", String(min));

        if (max >= onlinePrice.max) params.delete("online_price_max");
        else params.set("online_price_max", String(max));
      });
    },
    [onlinePrice, updateQuery]
  );

  // ─────────────────────────────────────────────────────────────────────────
  // Counts & visibility
  // ─────────────────────────────────────────────────────────────────────────

  const availableLanguages = useMemo(() => filterStats?.languages || [], [filterStats?.languages]);

  const getCategoryCount = useCallback(
    (slug: string) => filterStats?.categories?.find((c) => c.slug === slug)?.lawyer_count || 0,
    [filterStats?.categories]
  );

  const getExperienceCount = useCallback(
    (range: string) => filterStats?.experience?.find((e) => e.range === range)?.lawyer_count || 0,
    [filterStats?.experience]
  );

  const getRatingCount = useCallback(
    (stars: number) => filterStats?.ratings?.find((r) => r.stars === stars)?.lawyer_count ?? 0,
    [filterStats?.ratings]
  );

  const visibleCategories = useMemo(
    () => categories.filter((cat) => cat.slug && typeof cat.slug === "string"),
    [categories]
  );

  const displayedCategories = useMemo(
    () =>
      isCategoriesExpanded
        ? visibleCategories
        : visibleCategories.slice(0, CATEGORIES_VISIBLE_LIMIT),
    [isCategoriesExpanded, visibleCategories]
  );

  const hasMoreCategories = visibleCategories.length > CATEGORIES_VISIBLE_LIMIT;

  const handleExpandToggle = useCallback((e: React.MouseEvent | React.KeyboardEvent) => {
    if ("key" in e && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    setIsCategoriesExpanded((prev) => !prev);
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <aside className="hidden sticky top-4 lg:flex lg:flex-[1_0_auto] lg:w-[23%] lg:self-start">
      <div className="bg-white rounded-lg border border-border-light w-full sticky top-22">
        <div className="p-2 border-b border-border-light">
          <h3 className="font-semibold text-lg">Filter</h3>
        </div>

        <div
          aria-busy={isPending || isLoading}
          className={isPending || isLoading ? "pointer-events-none" : undefined}
        >
          {onlinePrice && (
            <PriceSlider
              key={`${onlinePrice.min}-${onlinePrice.max}-${selectedOnlinePriceMin ?? ""}-${selectedOnlinePriceMax ?? ""}`}
              price={onlinePrice}
              selectedMin={selectedOnlinePriceMin}
              selectedMax={selectedOnlinePriceMax}
              onValueCommit={handleOnlinePriceCommit}
            />
          )}

          {/* Languages */}
          {availableLanguages.length > 0 && (
            <div className="p-3 border-b border-border-light">
              <label className="block text-sm font-semibold text-text-primary mb-3">
                Gesprochene Sprachen
              </label>
              <div className="space-y-3 max-h-60 overflow-y-auto custom-scrollbar">
                {availableLanguages.map((lang) => {
                  const isSelected = searchParams.getAll("languages").includes(lang.name);
                  return (
                    <FilterCheckbox
                      key={lang.id}
                      id={`lang-${lang.id}`}
                      label={lang.name}
                      count={lang.lawyer_count}
                      checked={isSelected}
                      onChange={() => handleLanguageToggle(lang.name)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Categories — PRIMARY FILTER (path-based) */}
          {visibleCategories.length > 0 && (
            <div className="p-3 border-b border-border-light">
              <label className="block text-sm font-semibold text-text-primary mb-3">
                Kategorien
              </label>
              <div className="space-y-3">
                {displayedCategories.map((cat) => {
                  // ✅ Now reads from path, not query
                  const isSelected = currentState.categorySlug === cat.slug;
                  const count = getCategoryCount(cat.slug as string);

                  return (
                    <FilterCheckbox
                      key={cat.id}
                      id={`cat-${cat.id}`}
                      label={cat.title}
                      count={count}
                      checked={isSelected}
                      onChange={() => handleCategoryToggle(cat.slug as string)}
                    />
                  );
                })}
              </div>

              {hasMoreCategories && (
                <button
                  type="button"
                  onClick={handleExpandToggle}
                  onKeyDown={handleExpandToggle}
                  aria-expanded={isCategoriesExpanded}
                  aria-controls="categories-list"
                  className="flex items-center gap-1.5 text-focus hover:text-[#0057b8] text-sm mt-3"
                >
                  <span>
                    {isCategoriesExpanded
                      ? "Weniger anzeigen"
                      : `Alle anzeigen (${visibleCategories.length})`}
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isCategoriesExpanded ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              )}
            </div>
          )}

          {/* Reviews */}
          <div className="p-3 border-b border-border-light">
            <label className="block text-sm font-semibold text-text-primary mb-3">
              Bewertungen
            </label>
            <div className="space-y-3">
              {AVAILABLE_REVIEWS.map((r) => {
                const isSelected = searchParams.getAll("rating").includes(String(r.stars));
                const count = getRatingCount(r.stars);

                return (
                  <FilterCheckbox
                    key={r.stars}
                    id={`rating-${r.stars}`}
                    label={r.label}
                    count={count}
                    checked={isSelected}
                    onChange={() => handleRatingToggle(r.stars)}
                  />
                );
              })}
            </div>
          </div>

          {/* Experience */}
          <div className="p-3">
            <label className="block text-sm font-semibold text-text-primary mb-3">Erfahrung</label>
            <div className="space-y-3">
              {AVAILABLE_EXPERIENCE.map((exp) => {
                const isSelected = searchParams.get("experience") === exp.range;
                const count = getExperienceCount(exp.range);

                return (
                  <FilterCheckbox
                    key={exp.range}
                    id={`exp-${exp.range}`}
                    label={exp.label}
                    count={count}
                    checked={isSelected}
                    onChange={() => handleExperienceToggle(exp.range)}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function FilterCheckbox({
  id,
  label,
  count,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label htmlFor={id} className="flex items-center gap-2 cursor-pointer group select-none">
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={onChange}
        aria-label={`Nach ${label} filtern`}
        className="peer sr-only"
      />
      <span
        className="
          inline-flex items-center justify-center
          w-5 h-5
          rounded-sm
          border border-input-border
          bg-white
          transition-colors
          group-hover:border-gray-400
          [&>svg]:opacity-0
          peer-checked:bg-[#00852f]
          peer-checked:border-[#00852f]
          peer-checked:[&>svg]:opacity-100
          peer-focus-visible:ring-2
          peer-focus-visible:ring-[#00852f]
          peer-focus-visible:ring-offset-2"
        aria-hidden="true"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" className="w-4 h-4 text-white">
          <path
            d="M56.33 102a6 6 0 0 1-4.24-1.75L19.27 67.54A6.014 6.014 0 1 1 27.74 59l27.94 27.88 44-58.49a6 6 0 1 1 9.58 7.22l-48.17 64a6 6 0 0 1-4.34 2.39z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="text-[13px] text-text-primary group-hover:text-gray-900 flex-1 truncate">
        {label}
      </span>

      {typeof count === "number" && (
        <span className="text-[11px] text-gray-500" aria-label={`${count} Ergebnisse`}>
          ({count})
        </span>
      )}
    </label>
  );
}
