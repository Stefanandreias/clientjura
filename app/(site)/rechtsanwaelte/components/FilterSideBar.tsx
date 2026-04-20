// app/(site)/avocati/components/FilterSidebar.tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition, useMemo, useState, useCallback } from "react";
import type { PublicCategory } from "@/lib/services/lawyers/types";

// Interfețele aliniate cu ce returnează acum Backend-ul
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
  stars: number; // 1..5
  lawyer_count: number; // poate fi 0
}

interface FilterStats {
  languages: Language[];
  categories: CategoryStats[];
  experience: ExperienceRange[];
  ratings?: RatingStat[]; // nou
}

interface FilterSidebarProps {
  filterStats?: FilterStats;
  categories?: PublicCategory[];
}

// Experiența rămâne constantă pentru UI, dar count-ul vine din backend
const AVAILABLE_EXPERIENCE = [
  { range: "1-3", label: "1–3 Jahre" },
  { range: "3-5", label: "3–5 Jahre" },
  { range: "5-10", label: "5–10 Jahre" },
  { range: "10+", label: "Mehr als 10 Jahre" },
] as const;

// UI pentru recenzii (1..5)
const AVAILABLE_REVIEWS = [
  { stars: 5, label: "5 Sterne" },
  { stars: 4, label: "4 Sterne" },
  { stars: 3, label: "3 Sterne" },
  { stars: 2, label: "2 Sterne" },
  { stars: 1, label: "1 Stern" },
] as const;

const CATEGORIES_VISIBLE_LIMIT = 6;

export function FilterSidebar({ filterStats, categories = [] }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // STATE pentru expandarea categoriilor
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(false);

  // --- 1. HANDLERS PENTRU TOGGLE (URL Updates) - MEMOIZED ---

  const handleLanguageToggle = useCallback(
    (languageName: string) => {
      const params = new URLSearchParams(searchParams.toString());
      const currentLanguages = params.getAll("languages");

      if (currentLanguages.includes(languageName)) {
        params.delete("languages");
        currentLanguages
          .filter((l) => l !== languageName)
          .forEach((l) => params.append("languages", l));
      } else {
        params.append("languages", languageName);
      }

      params.delete("page");

      startTransition(() => {
        router.push(`?${params.toString()}`, { scroll: false });
      });
    },
    [searchParams, router]
  );

  const handleCategoryToggle = useCallback(
    (slug: string) => {
      const params = new URLSearchParams(searchParams.toString());

      const currentCategory = params.get("category");

      params.delete("category");
      params.delete("category_id");
      params.delete("subcategory");
      params.delete("subcategory_id");

      if (currentCategory !== slug) {
        params.set("category", slug);
      }

      params.delete("page");
      startTransition(() => {
        router.push(`?${params.toString()}`, { scroll: false });
      });
    },
    [searchParams, router]
  );

  const handleExperienceToggle = useCallback(
    (range: string) => {
      const params = new URLSearchParams(searchParams.toString());
      const currentExp = params.get("experience");

      if (currentExp === range) {
        params.delete("experience");
      } else {
        params.set("experience", range);
      }

      params.delete("page");
      startTransition(() => {
        router.push(`?${params.toString()}`, { scroll: false });
      });
    },
    [searchParams, router]
  );

  // ⭐ Rating (multi-select) în URL: ?rating=4&rating=5 (sau single)
  const handleRatingToggle = useCallback(
    (stars: number) => {
      const params = new URLSearchParams(searchParams.toString());
      const currentRatings = params.getAll("rating"); // string[]
      const str = String(stars);

      if (currentRatings.includes(str)) {
        params.delete("rating");
        currentRatings
          .filter((r) => r !== str)
          .forEach((r) => params.append("rating", r));
      } else {
        params.append("rating", str);
      }

      params.delete("page");
      startTransition(() => {
        router.push(`?${params.toString()}`, { scroll: false });
      });
    },
    [searchParams, router]
  );

  // --- 2. CALCUL COUNT-URI - MEMOIZED ---

  const availableLanguages = useMemo(() => filterStats?.languages || [], [filterStats?.languages]);

  const getCategoryCount = useCallback(
    (slug: string) => {
      const stat = filterStats?.categories?.find((c) => c.slug === slug);
      return stat?.lawyer_count || 0;
    },
    [filterStats?.categories]
  );

  const getExperienceCount = useCallback(
    (range: string) => {
      const stat = filterStats?.experience?.find((e) => e.range === range);
      return stat?.lawyer_count || 0;
    },
    [filterStats?.experience]
  );

  const getRatingCount = useCallback(
    (stars: number) => {
      const stat = filterStats?.ratings?.find((r) => r.stars === stars);
      return stat?.lawyer_count ?? 0;
    },
    [filterStats?.ratings]
  );

  // --- 3. VIZIBILITATE - MEMOIZED ---

  const visibleCategories = useMemo(
    () => categories.filter((cat) => cat.slug && typeof cat.slug === "string"),
    [categories]
  );

  const displayedCategories = useMemo(
    () => (isCategoriesExpanded ? visibleCategories : visibleCategories.slice(0, CATEGORIES_VISIBLE_LIMIT)),
    [isCategoriesExpanded, visibleCategories]
  );

  const hasMoreCategories = visibleCategories.length > CATEGORIES_VISIBLE_LIMIT;

  const handleExpandToggle = useCallback((e: React.MouseEvent | React.KeyboardEvent) => {
    if ("key" in e && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    setIsCategoriesExpanded((prev) => !prev);
  }, []);

  return (
    <aside className="hidden sticky top-4 lg:flex lg:flex-[1_0_auto] lg:w-[23%] lg:self-start">
      <div className="bg-white rounded-lg border border-border-light w-full sticky top-22">
        <div className="p-2 border-b border-border-light">
          <h3 className="font-semibold text-lg">Filter</h3>
        </div>

        {/* Loading Overlay */}
        <div
          className={`transition-opacity duration-200 ${
            isPending ? "opacity-50 pointer-events-none" : "opacity-100"
          }`}
        >
          {/* --- LANGUAGES (Dinamic din API) --- */}
          {availableLanguages.length > 0 && (
            <div className="p-3 border-b border-border-light">
              <label className="block text-sm font-semibold text-text-primary mb-3">Gesprochene Sprachen</label>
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

          {/* --- CATEGORIES (CU EXPAND/COLLAPSE BOOKING STYLE) --- */}
          {visibleCategories.length > 0 && (
            <div className="p-3 border-b border-border-light">
              <label className="block text-sm font-semibold text-text-primary mb-3">Kategorien</label>
              <div className="space-y-3">
                {displayedCategories.map((cat) => {
                  const isSelected = searchParams.get("category") === cat.slug;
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
                  <span>{isCategoriesExpanded ? `Weniger anzeigen` : `Alle anzeigen (${visibleCategories.length})`}</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`w-4 h-4 transition-transform duration-200 ${isCategoriesExpanded ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              )}
            </div>
          )}

          {/* --- REVIEWS (conectat la URL + stats din backend; NU se dezactivează la 0) --- */}
          <div className="p-3 border-b border-border-light">
            <label className="block text-sm font-semibold text-text-primary mb-1">Bewertungen</label>
            <p className="text-[12px] text-gray-600 mb-3">Nach durchschnittlicher Bewertungsnote filtern.</p>

            <div className="space-y-3">
              {AVAILABLE_REVIEWS.map((r) => {
                const isSelected = searchParams.getAll("rating").includes(String(r.stars));
                const count = getRatingCount(r.stars);

                return (
                  <FilterCheckbox
                    key={r.stars}
                    id={`rating-${r.stars}`}
                    label={r.label}
                    count={count} // 0 e OK și rămâne clickable
                    checked={isSelected}
                    onChange={() => handleRatingToggle(r.stars)}
                  />
                );
              })}
            </div>
          </div>

          {/* --- EXPERIENCE --- */}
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

// Componenta UI pentru Checkbox - OPTIMIZATĂ
function FilterCheckbox({
  id,
  label,
  count,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  count?: number; // optional ca să putem afișa secțiuni fără count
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
      <span className="text-[13px] text-text-primary group-hover:text-gray-900 flex-1 truncate">{label}</span>

      {typeof count === "number" && (
        <span className="text-[11px] text-gray-500" aria-label={`${count} Ergebnisse`}>
          ({count})
        </span>
      )}
    </label>
  );
}