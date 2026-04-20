"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useCallback, useTransition } from "react";

interface ActiveFiltersChipsProps {
  categoryLabels?: Map<string, string>;
}

const EXPERIENCE_LABELS: Record<string, string> = {
  "1-3": "1–3 Jahre",
  "3-5": "3–5 Jahre",
  "5-10": "5–10 Jahre",
  "10+": "10+ Jahre",
} as const;

// ✅ Extrage icon-ul ca component separat (nu trebuie memoizat)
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

export function ActiveFiltersChips({ categoryLabels }: ActiveFiltersChipsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // ✅ Extrage toate filter values o singură dată
  const languages = useMemo(() => searchParams.getAll("languages"), [searchParams]);
  const categorySlugs = useMemo(() => searchParams.getAll("category"), [searchParams]);
  const experience = useMemo(() => searchParams.get("experience"), [searchParams]);

  const hasAny = useMemo(
    () => languages.length > 0 || categorySlugs.length > 0 || !!experience,
    [languages.length, categorySlugs.length, experience]
  );

  // ✅ Helper function pentru URL updates - DRY principle
  const updateUrl = useCallback((updater: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    updater(params);
    params.delete("page");
    
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `?${qs}` : "?", { scroll: false });
    });
  }, [searchParams, router]);

  // ✅ Handlers simplificați cu helper
  const removeLanguage = useCallback(
    (language: string) => {
      updateUrl((params) => {
        const all = params.getAll("languages");
        params.delete("languages");
        all
          .filter((l) => l !== language)
          .forEach((l) => params.append("languages", l));
      });
    },
    [updateUrl]
  );

  const removeCategory = useCallback(
    (slug: string) => {
      updateUrl((params) => {
        const all = params.getAll("category");
        params.delete("category");
        all
          .filter((s) => s !== slug)
          .forEach((s) => params.append("category", s));
      });
    },
    [updateUrl]
  );

  const clearExperience = useCallback(() => {
    updateUrl((params) => {
      params.delete("experience");
    });
  }, [updateUrl]);

  // ✅ Memoizează category labels o singură dată
  const categoryChips = useMemo(
    () =>
      categorySlugs.map((slug) => ({
        slug,
        label: categoryLabels?.get(slug) || slug,
      })),
    [categorySlugs, categoryLabels]
  );

  if (!hasAny) return null;

  return (
    <div className="lg:hidden bg-white px-4 pb-4">
      <div
        className={`flex flex-wrap gap-2 transition-opacity duration-200 ${
          isPending ? "opacity-50 pointer-events-none" : "opacity-100"
        }`}
      >
        {/* Languages */}
        {languages.map((language) => (
          <FilterChip
            key={`lang-${language}`}
            label={language}
            onRemove={() => removeLanguage(language)}
            ariaLabel={`Filter entfernen: ${language}`}
          />
        ))}

        {/* Categories */}
        {categoryChips.map(({ slug, label }) => (
          <FilterChip
            key={`cat-${slug}`}
            label={label}
            onRemove={() => removeCategory(slug)}
            ariaLabel={`Filter entfernen: ${label}`}
          />
        ))}

        {/* Experience */}
        {experience && EXPERIENCE_LABELS[experience] && (
          <FilterChip
            key="exp"
            label={EXPERIENCE_LABELS[experience]}
            onRemove={clearExperience}
            ariaLabel={`Filter entfernen: ${EXPERIENCE_LABELS[experience]}`}
          />
        )}
      </div>
    </div>
  );
}

// ✅ Component separat pentru chip - reusable și testabil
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