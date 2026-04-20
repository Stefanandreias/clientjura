// app/(site)/avocati/components/FilterMobileModal.tsx
"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { PublicCategory } from "@/lib/services/lawyers/types";

// ✅ Types pentru filter_stats (la fel ca în FilterSidebar)
interface LanguageStat {
  id: number;
  name: string;
  icon_url: string | null;
  lawyer_count: number;
}

interface CategoryStat {
  id: string;
  title: string;
  lawyer_count: number;
}

interface ExperienceRangeStat {
  range: string;
  label: string;
  lawyer_count: number;
}

interface FilterStats {
  languages: LanguageStat[];
  categories: CategoryStat[];
  experience: ExperienceRangeStat[];
}

interface FilterMobileModalProps {
  isOpen: boolean;
  onClose: () => void;
  filterStats?: FilterStats;
  totalCount?: number;
}

const AVAILABLE_LANGUAGES = [
  "Romana",
  "Engleza",
  "Franceza",
  "Germana",
  "Italiana",
  "Spaniola",
  "Portugheza",
];

export function FilterMobileModal({
  isOpen,
  onClose,
  filterStats,
  totalCount,
}: FilterMobileModalProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // ✅ categories din taxonomie (pentru slug-uri)
  const [categories, setCategories] = useState<PublicCategory[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const res = await fetch("/api/public/taxonomy", { cache: "force-cache" });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.categories) {
          setCategories(data.categories);
        }
      } catch {
        // silent
      }
    }

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  // 🔒 Lock scroll pe body când modalul e deschis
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

  // ✅ State derivat din URL (la fel ca în FilterSidebar)
  const selectedLanguages = searchParams.getAll("languages");
  const selectedCategorySlugs = searchParams.getAll("category");
  const selectedExperience = searchParams.get("experience") || "";

  // ✅ Helperi pentru count (identic cu FilterSidebar)
  const getLanguageCount = (languageName: string): number => {
    const lang = filterStats?.languages.find((l) => l.name === languageName);
    return lang?.lawyer_count || 0;
  };

  const getCategoryCount = (categoryTitle: string): number => {
    const cat = filterStats?.categories.find((c) => c.title === categoryTitle);
    return cat?.lawyer_count || 0;
  };

  const totalLabel =
    typeof totalCount === "number"
      ? `${totalCount.toLocaleString("ro-RO")} avocat${
          totalCount === 1 ? "" : "i"
        } disponibili`
      : "Avocați disponibili";

  // ✅ Languages – logic identică FilterSidebar
  const handleLanguageToggle = (language: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const allLanguages = params.getAll("languages");
    const isSelected = selectedLanguages.includes(language);

    params.delete("languages");

    const nextLanguages = isSelected
      ? allLanguages.filter((l) => l !== language)
      : [...allLanguages, language];

    nextLanguages.forEach((lang) => params.append("languages", lang));
    params.delete("page");

    startTransition(() => {
      router.push(`?${params.toString()}`, { scroll: false });
    });
  };

  // ✅ Categories – logic IDENTICĂ FilterSidebar (acum și în mobil)
  const handleCategoryToggle = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const allCategories = params.getAll("category");
    const isSelected = selectedCategorySlugs.includes(slug);

    params.delete("category");
    params.delete("category_id");
    params.delete("subcategory");
    params.delete("subcategory_id");

    let nextCategories: string[];
    if (isSelected) {
      nextCategories = allCategories.filter((c) => c !== slug);
    } else {
      nextCategories = [...allCategories, slug];
    }

    nextCategories.forEach((c) => params.append("category", c));
    params.delete("page");

    startTransition(() => {
      const qs = params.toString();
      router.push(qs ? `?${qs}` : "?", { scroll: false });
    });
  };

  // ✅ Experience – identic sidebar
  const handleExperienceToggle = (range: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (selectedExperience === range) {
      params.delete("experience");
    } else {
      params.set("experience", range);
    }

    params.delete("page");

    startTransition(() => {
      router.push(`?${params.toString()}`, { scroll: false });
    });
  };

  // ✅ Reset toate filtrele
  const handleClearAll = () => {
    const params = new URLSearchParams(searchParams.toString());

    params.delete("languages");
    params.delete("category");
    params.delete("category_id");
    params.delete("subcategory");
    params.delete("subcategory_id");
    params.delete("experience");
    params.delete("page");

    startTransition(() => {
      const qs = params.toString();
      router.push(qs ? `?${qs}` : "?", { scroll: false });
      onClose();
    });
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
              <h2 className="text-xl text-text-primary font-bold">Filtre</h2>
              <button
                onClick={onClose}
                className="p-2.5 -ml-2 hover:bg-gray-100 rounded-sm transition-colors"
                type="button"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="20px"
                >
                  <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z"></path>
                </svg>
              </button>
            </div>

            {/* CONTENT – scrollable */}
            <div className="flex-1 overflow-y-auto bg-white">
              {/* Limbi vorbite */}
              <section className="px-4">
                <p className="pt-4 pb-0.5 text-base font-bold text-text-primary">
                  Limbi vorbite
                </p>
                <div>
                  {AVAILABLE_LANGUAGES.map((language) => {
                    const isSelected = selectedLanguages.includes(language);
                    const count = getLanguageCount(language);

                    return (
                      <label
                        key={language}
                        className="flex items-center gap-3 py-3.5 cursor-pointer group select-none"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleLanguageToggle(language)}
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
                        <span className="text-sm text-text-primary flex-1">
                          {language}
                        </span>
                        {count > 0 && (
                          <span className="text-sm pr-2 text-text-primary">
                            {count}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </section>

              {/* Categorii */}
              {filterStats?.categories && filterStats.categories.length > 0 && (
                <section className="px-4">
                  <p className="pt-4 pb-0.5 text-base font-bold text-text-primary">
                    Categorii
                  </p>
                  <div>
                    {categories
                      .filter((cat) => cat.slug)
                      .map((cat) => {
                        const isSelected = selectedCategorySlugs.includes(
                          cat.slug as string
                        );
                        const count = getCategoryCount(cat.title);

                        return (
                          <label
                            key={cat.id}
                            className="flex items-center gap-3 py-3.5 cursor-pointer group select-none"
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() =>
                                handleCategoryToggle(cat.slug as string)
                              }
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
                            <span className="text-sm text-text-primary flex-1">
                              {cat.title}
                            </span>
                            {count > 0 && (
                              <span className="text-sm text-text-primary pr-2">
                                {count}
                              </span>
                            )}
                          </label>
                        );
                      })}
                  </div>
                </section>
              )}

              {/* Experiență */}
              {filterStats?.experience && filterStats.experience.length > 0 && (
                <section className="px-4">
                  <p className="pt-4 pb-0.5 text-base font-bold text-text-primary">
                    Experiență
                  </p>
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
                          <span className="text-sm text-text-primary flex-1">
                            {exp.label}
                          </span>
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
                  Eliminați toate filtrele
                </button>
              </div>
              <div className="text-center">
                <button
                  onClick={onClose}
                  type="button"
                  disabled={isPending}
                  className="h-12 px-12 bg-btn-search hover:bg-btn-search-border border border-border-search text-txt-btn rounded-sm font-semibold text-base transition-all shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap disabled:opacity-60"
                >
                  Aplică filtrele
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
