// app/help/(legal)/_components/LegalMobileNav.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LEGAL_PAGES } from "../_data/legal-nav";

/**
 * Mobile-only legal section navigator.
 * Closes automatically on route change.
 * Hidden on desktop (lg+) — use <LegalSidebar /> instead.
 */
export function LegalMobileNav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  // Find current page label for the trigger button
  const activePage = LEGAL_PAGES.find(
    (p) => pathname === p.href || pathname?.startsWith(`${p.href}/`)
  );

  // Close on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;

    function handleClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen]);

  return (
    <div ref={navRef} className="relative mb-6 lg:hidden">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="flex w-full items-center justify-between gap-3 rounded-full border border-border bg-surface px-4 py-2.5 text-sm transition-colors hover:bg-rect"
      >
        <span className="flex items-center gap-2.5 text-text-primary">
          <PagesIcon />
          <span className="font-medium">
            {activePage?.label ?? "Rechtliches"}
          </span>
        </span>
        <ChevronIcon isOpen={isOpen} />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <nav
          aria-label="Rechtliche Seiten (mobil)"
          className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-border bg-surface"
        >
          <ul className="py-1.5">
            {LEGAL_PAGES.map((page) => {
              const isActive =
                pathname === page.href ||
                pathname?.startsWith(`${page.href}/`);

              return (
                <li key={page.slug}>
                  <Link
                    href={page.href}
                    aria-current={isActive ? "page" : undefined}
                    className="mx-1.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-rect aria-[current=page]:bg-rect aria-[current=page]:font-medium"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-border aria-[current=page]:bg-text-primary"
                      {...(isActive && { "aria-current": "page" })}
                    />
                    <span
                      className="text-text-secondary aria-[current=page]:text-text-primary"
                      {...(isActive && { "aria-current": "page" })}
                    >
                      {page.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}

/* ─── SVG Icons ─── */

function PagesIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-placeholder"
    >
      <path d="M15 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7z" />
      <path d="M14 2v4a1 1 0 001 1h4" />
    </svg>
  );
}

function ChevronIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`text-placeholder transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}