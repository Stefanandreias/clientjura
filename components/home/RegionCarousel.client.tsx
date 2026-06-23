// components/home/RegionCarousel.client.tsx
"use client";

import * as React from "react";
import Link from "next/link";

// Card shape for the Bundesländer section.
export type RegionCardData = {
  name: string;
  slug: string;
  image: string; // /assets/regions/<slug>.svg
  href: string;
  subtitle: string; // derived from lawyer_count (or static fallback)
  /** When false, the card renders non-clickable (no indexable link to an empty region). */
  isActive: boolean;
};

interface RegionCarouselClientProps {
  regions: RegionCardData[];
}

export default function RegionCarouselClient({ regions }: RegionCarouselClientProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  const updateScrollState = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 1);
    setCanScrollRight(el.scrollLeft < maxScroll - 1);
  }, []);

  React.useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);

  const scrollByDir = React.useCallback((dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  }, []);

  if (!regions?.length) return null;

  // Desktop arrows only make sense when content overflows.
  const showNavigation = canScrollLeft || canScrollRight;

  return (
    <div className="relative w-full">
      {/* Scroll track. Mobile: swipe-only with 16px start/end padding.
          Desktop: 7 cards fit exactly in 1400px (no inner padding). */}
      <div
        ref={trackRef}
        className="
          flex gap-4 overflow-x-auto px-4 lg:px-0
          [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          snap-x snap-mandatory lg:snap-none scroll-pl-4
        "
        role="list"
        aria-label="Bundesländer"
      >
        {regions.map((region) => {
          // Identical visual wrapper for active (link) and inactive (non-link).
          const wrapperClass = `
            group snap-start shrink-0
            basis-[40%] lg:basis-auto lg:w-[186.28px]
            rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-focus
          `;

          const inner = (
            <>
              {/* Map area */}
              <div className="flex h-[137px] w-full items-center justify-center rounded-lg bg-[#F8F8F8] p-2 lg:p-5">
                {/* Plain <img>: no remote-domain config, and a missing SVG simply
                    fails to paint without crashing — the card structure stays. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={region.image}
                  alt={`Bundesland ${region.name}`}
                  loading="lazy"
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.visibility = "hidden";
                  }}
                />
              </div>

              {/* Text area — 12px gap from map */}
              <div className="mt-3">
                <h3 className="text-sm lg:text-base font-semibold text-[#1A1A1A]">
                  {region.name}
                </h3>
                <p className="text-xs lg:text-sm text-placeholder">{region.subtitle}</p>
              </div>
            </>
          );

          // Active → real, crawlable internal link. Inactive → same visual card but
          // not a link (no indexable link to an empty regional page).
          return region.isActive ? (
            <Link
              key={region.slug}
              href={region.href}
              role="listitem"
              className={wrapperClass}
              aria-label={`Rechtsanwälte im Bundesland ${region.name} ansehen`}
            >
              {inner}
            </Link>
          ) : (
            <div
              key={region.slug}
              role="listitem"
              aria-disabled="true"
              aria-label={`${region.name} – bald verfügbar`}
              className={wrapperClass}
            >
              {inner}
            </div>
          );
        })}

        {/* Trailing spacer guarantees 16px end-padding after the last card on mobile. */}
        <div className="shrink-0 w-px lg:hidden" aria-hidden="true" />
      </div>

      {/* Desktop scroll controls — mirror the existing homepage carousel buttons.
          Hidden on mobile (swipe-only). Vertically centered on the 137px map row. */}
      {showNavigation && (
        <>
          <button
            type="button"
            onClick={() => scrollByDir(-1)}
            disabled={!canScrollLeft}
            aria-label="Vorherige Bundesländer anzeigen"
            className="
              absolute left-0 top-17 z-10 hidden lg:flex h-10 w-10 -translate-x-1/2 -translate-y-1/2
              items-center justify-center rounded-full bg-white shadow-md border border-[#cfdad4]
              disabled:opacity-0 disabled:pointer-events-none transition-opacity
            "
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px" aria-hidden="true">
              <path d="M14.09 19.24a.87.87 0 0 1-.64-.27l-6.06-6.06c-.25-.25-.39-.59-.39-.94s.12-.69.36-.94l6.06-6.06a.909.909 0 0 1 1.3 1.27l-.02.02-5.69 5.72 5.72 5.72c.35.35.36.91.02 1.27l-.02.02a.9.9 0 0 1-.64.27" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => scrollByDir(1)}
            disabled={!canScrollRight}
            aria-label="Nächste Bundesländer anzeigen"
            className="
              absolute right-0 top-17 z-10 hidden lg:flex h-10 w-10 translate-x-1/2 -translate-y-1/2
              items-center justify-center rounded-full bg-white shadow-md border border-[#cfdad4]
              disabled:opacity-0 disabled:pointer-events-none transition-opacity
            "
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px" aria-hidden="true">
              <path d="M9.91 19.24c.24 0 .47-.09.64-.27l6.06-6.06c.25-.25.39-.59.39-.94s-.12-.69-.36-.94l-6.06-6.06a.909.909 0 0 0-1.3 1.27l.02.02 5.69 5.72-5.72 5.72c-.35.35-.36.91-.02 1.27l.02.02c.17.17.4.27.64.27" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
