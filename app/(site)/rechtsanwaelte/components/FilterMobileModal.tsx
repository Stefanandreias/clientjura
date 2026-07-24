// app/(site)/rechtsanwaelte/components/FilterMobileModal.tsx
"use client";

import { useCallback, useEffect, useMemo, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { OnlinePriceStats, PublicCategory } from "@/lib/services/lawyers/types";
import { buildListUrl, parseListSort } from "@/lib/url/build-list-url";
import { parseFilterSegmentsWithRegion } from "@/lib/url/parse-filters";
import { PriceSlider } from "./PriceSlider";

interface LanguageStat {
  id: number;
  name: string;
  icon_url: string | null;
  lawyer_count: number;
}

interface CategoryStat {
  id: string;
  title: string;
  slug: string;
  lawyer_count: number;
}

interface ExperienceRangeStat {
  range: string;
  label: string;
  lawyer_count: number;
}

interface RatingStat {
  stars: number;
  lawyer_count: number;
}

interface FilterStats {
  languages: LanguageStat[];
  categories: CategoryStat[];
  experience: ExperienceRangeStat[];
  ratings?: RatingStat[];
  cities?: string[];
  online_price?: OnlinePriceStats | null;
}

function parseOnlinePriceParam(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined;

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

interface FilterMobileModalProps {
  isOpen: boolean;
  onClose: () => void;
  filterStats?: FilterStats;
  totalCount?: number;
  /** Pass categories from parent (RSC) instead of fetching client-side */
  taxonomyCategories?: PublicCategory[];
  onNavigate?: (url: string) => void;
  isLoading?: boolean;
}

export function FilterMobileModal({
  isOpen,
  onClose,
  filterStats,
  totalCount,
  taxonomyCategories = [],
  onNavigate,
  isLoading = false,
}: FilterMobileModalProps) {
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
  const onlinePrice = filterStats?.online_price ?? null;
  const selectedOnlinePriceMin = useMemo(
    () => parseOnlinePriceParam(searchParams.get("online_price_min")),
    [searchParams]
  );
  const selectedOnlinePriceMax = useMemo(
    () => parseOnlinePriceParam(searchParams.get("online_price_max")),
    [searchParams]
  );

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // ─── Parse PATH state ───
  const cities = useMemo(() => filterStats?.cities ?? [], [filterStats?.cities]);

  const taxonomyForParse = useMemo(
    () => ({
      categories: taxonomyCategories,
      updated_at: null,
      popular: [],
    }),
    [taxonomyCategories]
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

  // ─── Query state ───
  const selectedLanguages = searchParams.getAll("languages");
  const selectedExperience = searchParams.get("experience") || "";

  // ─── Use languages from filterStats (NOT hardcoded list) ───
  const availableLanguages = filterStats?.languages || [];

  // ─── Counts ───
  const getCategoryCount = (slug: string): number => {
    return filterStats?.categories.find((c) => c.slug === slug)?.lawyer_count || 0;
  };

  const totalLabel =
    typeof totalCount === "number"
      ? `${totalCount.toLocaleString("de-AT")} ${
          totalCount === 1 ? "Anwalt verfügbar" : "Anwälte verfügbar"
        }`
      : "Anwälte verfügbar";

  // ─── Helper: update query (preserve pathname) ───
  const updateQuery = useCallback((updater: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    updater(params);
    params.delete("page");

    const qs = params.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;

    navigate(url);
  }, [pathname, searchParams, navigate]);

  // Languages (query)
  const handleLanguageToggle = (language: string) => {
    updateQuery((params) => {
      const all = params.getAll("languages");
      params.delete("languages");
      if (all.includes(language)) {
        all.filter((l) => l !== language).forEach((l) => params.append("languages", l));
      } else {
        [...all, language].forEach((l) => params.append("languages", l));
      }
    });
  };

  // Categories (PATH)
  const handleCategoryToggle = (slug: string) => {
    const newCategorySlug = pathState.categorySlug === slug ? undefined : slug;

    const url = buildListUrl({
      city: pathState.regionSlug ? undefined : pathState.city,
      regionSlug: pathState.regionSlug,
      categorySlug: newCategorySlug,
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
  };

  // Experience (query)
  const handleExperienceToggle = (range: string) => {
    updateQuery((params) => {
      if (selectedExperience === range) params.delete("experience");
      else params.set("experience", range);
    });
  };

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

  // Clear all — preserve city/region scope in path, clear everything else
  const handleClearAll = () => {
    const url = buildListUrl({
      city: pathState.regionSlug ? undefined : pathState.city,
      regionSlug: pathState.regionSlug,
      // category, rating, languages, experience, sort all cleared
    });

    navigate(url);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 lg:hidden bg-white"
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
        >
          <div className="relative flex h-full flex-col">
            {/* HEADER */}
            <div className="flex items-center justify-between px-4 pt-4 bg-white">
              <h2 className="text-lg font-semibold text-text-primary">Filter</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Filter schließen"
                className="p-2 -m-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-white">
              {/* Budget für Online-Beratung */}
              {onlinePrice && (
                <section className="border-b border-border-light px-4">
                  <PriceSlider
                    key={`${onlinePrice.min}-${onlinePrice.max}-${selectedOnlinePriceMin ?? ""}-${selectedOnlinePriceMax ?? ""}`}
                    className="px-0 py-4"
                    price={onlinePrice}
                    selectedMin={selectedOnlinePriceMin}
                    selectedMax={selectedOnlinePriceMax}
                    onValueCommit={handleOnlinePriceCommit}
                  />
                </section>
              )}

              {/* Gesprochene Sprachen */}
              {availableLanguages.length > 0 && (
                <section className="px-4">
                  <p className="pt-4 pb-0.5 text-base font-bold text-text-primary">
                    Gesprochene Sprachen
                  </p>
                  <div>
                    {availableLanguages.map((lang) => {
                      const isSelected = selectedLanguages.includes(lang.name);

                      return (
                        <label
                          key={lang.id}
                          className="flex items-center gap-3 py-3.5 cursor-pointer group select-none"
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleLanguageToggle(lang.name)}
                            className="peer sr-only"
                          />
                          <span
                            className="
                              inline-flex items-center justify-center
                              w-5.5 h-5.5
                              rounded-sm
                              border border-input-border
                              bg-white
                              transition-colors
                              group-hover:border-gray-400
                              [&>svg]:opacity-0
                              peer-checked:bg-[#00852f]
                              peer-checked:border-[#00852f]
                              peer-checked:[&>svg]:opacity-100"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 128 128"
                              className="w-4 h-4 text-white"
                              aria-hidden="true"
                            >
                              <path
                                d="M56.33 102a6 6 0 0 1-4.24-1.75L19.27 67.54A6.014 6.014 0 1 1 27.74 59l27.94 27.88 44-58.49a6 6 0 1 1 9.58 7.22l-48.17 64a6 6 0 0 1-4.34 2.39z"
                                fill="currentColor"
                              />
                            </svg>
                          </span>
                          <span className="text-sm text-text-primary flex-1">{lang.name}</span>
                          {lang.lawyer_count > 0 && (
                            <span className="text-sm pr-2 text-text-primary">
                              {lang.lawyer_count}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Kategorien */}
              {taxonomyCategories.length > 0 && (
                <section className="px-4">
                  <p className="pt-4 pb-0.5 text-base font-bold text-text-primary">Kategorien</p>
                  <div>
                    {taxonomyCategories
                      .filter((cat) => cat.slug)
                      .map((cat) => {
                        const isSelected = pathState.categorySlug === cat.slug;
                        const count = getCategoryCount(cat.slug as string);

                        return (
                          <label
                            key={cat.id}
                            className="flex items-center gap-3 py-3.5 cursor-pointer group select-none"
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleCategoryToggle(cat.slug as string)}
                              className="peer sr-only"
                            />
                            <span
                              className="
                                inline-flex items-center justify-center
                                w-5.5 h-5.5
                                rounded-sm
                                border border-input-border
                                bg-white
                                transition-colors
                                group-hover:border-gray-400
                                [&>svg]:opacity-0
                                peer-checked:bg-[#00852f]
                                peer-checked:border-[#00852f]
                                peer-checked:[&>svg]:opacity-100"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 128 128"
                                className="w-4 h-4 text-white"
                                aria-hidden="true"
                              >
                                <path
                                  d="M56.33 102a6 6 0 0 1-4.24-1.75L19.27 67.54A6.014 6.014 0 1 1 27.74 59l27.94 27.88 44-58.49a6 6 0 1 1 9.58 7.22l-48.17 64a6 6 0 0 1-4.34 2.39z"
                                  fill="currentColor"
                                />
                              </svg>
                            </span>
                            <span className="text-sm text-text-primary flex-1">{cat.title}</span>
                            {count > 0 && (
                              <span className="text-sm text-text-primary pr-2">{count}</span>
                            )}
                          </label>
                        );
                      })}
                  </div>
                </section>
              )}

              {/* Erfahrung */}
              {filterStats?.experience && filterStats.experience.length > 0 && (
                <section className="px-4">
                  <p className="pt-4 pb-0.5 text-base font-bold text-text-primary">Erfahrung</p>
                  <div>
                    {filterStats.experience.map((exp) => {
                      const isSelected = selectedExperience === exp.range;

                      return (
                        <label
                          key={exp.range}
                          className="flex items-center gap-3 py-3.5 cursor-pointer group select-none"
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleExperienceToggle(exp.range)}
                            className="peer sr-only"
                          />
                          <span
                            className="
                              inline-flex items-center justify-center
                              w-5.5 h-5.5
                              rounded-sm
                              border border-input-border
                              bg-white
                              transition-colors
                              group-hover:border-gray-400
                              [&>svg]:opacity-0
                              peer-checked:bg-[#00852f]
                              peer-checked:border-[#00852f]
                              peer-checked:[&>svg]:opacity-100"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 128 128"
                              className="w-4 h-4 text-white"
                              aria-hidden="true"
                            >
                              <path
                                d="M56.33 102a6 6 0 0 1-4.24-1.75L19.27 67.54A6.014 6.014 0 1 1 27.74 59l27.94 27.88 44-58.49a6 6 0 1 1 9.58 7.22l-48.17 64a6 6 0 0 1-4.34 2.39z"
                                fill="currentColor"
                              />
                            </svg>
                          </span>
                          <span className="text-sm text-text-primary flex-1">{exp.label}</span>
                          <span className="text-sm text-text-primary pr-2">
                            {exp.lawyer_count}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            {/* FOOTER */}
            <div className="flex w-full items-center justify-between gap-3 p-4 bg-white border-t border-gray-200">
              <div className="w-full text-text-primary">
                <div className="text-base font-bold">{totalLabel}</div>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-sm text-start text-focus"
                >
                  Alle Filter zurücksetzen
                </button>
              </div>
              <div className="text-center">
                <button
                  onClick={onClose}
                  type="button"
                  disabled={isPending || isLoading}
                  className="h-12 px-12 bg-btn-search hover:bg-btn-search-border border border-border-search text-txt-btn rounded-sm font-semibold text-base transition-all shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap disabled:opacity-60"
                >
                  Filter anwenden
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
