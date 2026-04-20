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

// ============================================
// ICON MAPPING BY SLUG (Rezolvă eroarea de null)
// ============================================

type CategoryIconMap = Record<string, React.ReactNode>;

// Mapează după slug (ex: "strafrecht"), mult mai stabil decât ID-ul (UUID)
const CATEGORY_ICONS: CategoryIconMap = {
  // Exemplu: "strafrecht": <DreptPenalIcon />,
  // Exemplu: "zivilrecht": <DreptCivilIcon />,
};

// Generic fallback icon (UI lăsat exact ca în original)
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
// COMPONENTS
// ============================================

type CategoryCardProps = {
  category: PublicCategory;
};

/** Card unic – mobile + desktop cu link funcțional */
function CategoryCard({ category }: CategoryCardProps) {
  // Fix eroare TypeScript (folosim slug sau string gol)
  const icon = CATEGORY_ICONS[category.slug || ""] || <DefaultCategoryIcon />;
  
  // Build URL cu slug + fallback pe ID pentru siguranță
  const href = `/rechtsanwaelte?category=${category.slug || category.id}`;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Adăugat 'title' pentru SEO */}
      <Link href={href} className="w-full" title={`Rechtsanwälte für ${category.title} finden`}>
        {/* CSS-ul tău original neatins */}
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
            
            {/* text în card doar pe desktop */}
            <span className="hidden text-center text-sm font-semibold lg:block">
              {category.title}
            </span>
          </CardHeader>
        </Card>
      </Link>

      {/* text sub card doar pe mobile */}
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
  categories: PublicCategory[]; // Max 9 categorii
};

export default function CategoryList({ categories }: CategoryListProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  // Primele 6 pentru mobile (2 rânduri × 3)
  const firstSix = categories.slice(0, 6);
  // Ultimele 3 pentru collapsible
  const lastThree = categories.slice(6, 9);

  return (
    // Tag <nav> pentru SEO în loc de <div> simplu
    <nav aria-label="Rechtsgebiete" className="w-full">
      {/* MOBILE: 2 rânduri × 3 + View 3 more (collapsible) */}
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
                <button className="mt-6 block w-full text-center text-sm text-slate-600 underline hover:text-slate-900">
                  {isOpen ? "Die 3 ausblenden" : "3 weitere anzeigen"}
                </button>
              </CollapsibleTrigger>
            </>
          )}
        </Collapsible>
      </div>

      {/* DESKTOP: toate 9 pe un rând (CSS original) */}
      <div className="hidden lg:grid lg:grid-cols-9 lg:gap-6">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </nav>
  );
}