// components/home/CategoryList.tsx
"use client";

import * as React from "react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { PublicCategory } from "@/lib/services/lawyers/types";
import { buildListUrl } from "@/lib/url/build-list-url";

// ============================================
// ICON MAPPING BY SLUG
// ============================================

type CategoryIconMap = Record<string, React.ReactNode>;

// Map by slug (stable, human-readable) — NOT by UUID
const CATEGORY_ICONS: CategoryIconMap = {
  // e.g. "strafrecht": <CriminalLawIcon />,
  // e.g. "arbeitsrecht": <LaborLawIcon />,
};

/** Generic fallback icon */
function DefaultCategoryIcon() {
  return (
    <svg
      className="h-8 w-8"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="4"
        ry="4"
        stroke="#0f172a"
        fill="none"
        strokeWidth="1.5"
      />
      <circle
        cx="9"
        cy="9"
        r="2"
        stroke="#0f172a"
        fill="none"
        strokeWidth="1.5"
      />
      <path
        d="M11 15h7M11 18h4"
        stroke="#0f172a"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ============================================
// CATEGORY CARD
// ============================================

type CategoryCardProps = {
  category: PublicCategory;
};

function CategoryCard({ category }: CategoryCardProps) {
  const icon = CATEGORY_ICONS[category.slug || ""] || <DefaultCategoryIcon />;

  // ✅ Path-based URL: /rechtsanwaelte/arbeitsrecht
  // No UUID fallback — parent already filtered out categories without slug
  const href = buildListUrl({ categorySlug: category.slug! });

  return (
    <div className="flex flex-col items-center gap-2">
      <Link
        href={href}
        className="w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded-2xl"
        title={`Rechtsanwälte für ${category.title} finden`}
        aria-label={`${category.title} – Anwalt finden`}
      >
        <Card
          className="
            flex h-24.5 w-25 cursor-pointer items-center justify-center
            rounded-2xl border bg-white shadow-sticky
            transition-transform duration-200 hover:-translate-y-1 hover:shadow-sticky
            lg:h-32 lg:w-full
          "
        >
          <CardHeader className="flex w-full flex-col items-center justify-center space-y-3 p-4 text-slate-900">
            {icon}
            {/* Desktop label inside card */}
            <span className="hidden text-center text-sm font-semibold lg:block">
              {category.title}
            </span>
          </CardHeader>
        </Card>
      </Link>

      {/* Mobile label below card */}
      <div className="flex h-8 items-center justify-center lg:hidden">
        <p className="w-25 text-center text-sm font-semibold leading-snug">
          {category.title}
        </p>
      </div>
    </div>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

type CategoryListProps = {
  /** Max 9 categories — already filtered for valid slugs by parent (RSC) */
  categories: PublicCategory[];
};

export default function CategoryList({ categories }: CategoryListProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const firstSix = categories.slice(0, 6);
  const lastThree = categories.slice(6, 9);

  return (
    <nav aria-label="Rechtsgebiete" className="w-full">
      {/* MOBILE: 6 visible + 3 collapsible */}
      <div className="lg:hidden">
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <div className="grid grid-cols-3 place-items-center gap-4">
            {firstSix.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>

          {lastThree.length > 0 && (
            <>
              <CollapsibleContent>
                <div className="mt-4 grid grid-cols-3 place-items-center gap-4">
                  {lastThree.map((category) => (
                    <CategoryCard key={category.id} category={category} />
                  ))}
                </div>
              </CollapsibleContent>

              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className="mt-6 block w-full text-center text-sm text-slate-600 underline hover:text-slate-900"
                  aria-label={isOpen ? "Drei Kategorien ausblenden" : "Drei weitere Kategorien anzeigen"}
                >
                  {isOpen ? "Die 3 ausblenden" : "3 weitere anzeigen"}
                </button>
              </CollapsibleTrigger>
            </>
          )}
        </Collapsible>
      </div>

      {/* DESKTOP: all 9 in one row */}
      <div className="hidden lg:grid lg:grid-cols-9 lg:gap-6">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </nav>
  );
}