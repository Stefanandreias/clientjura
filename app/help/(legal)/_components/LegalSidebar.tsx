// app/help/(legal)/_components/LegalSidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LEGAL_PAGES } from "../_data/legal-nav";

/**
 * Desktop-only sticky sidebar (Airbnb-style).
 * Hidden on mobile — use <LegalMobileNav /> instead.
 *
 * top-28 = accounts for sticky header (h-16 = 4rem) + spacing.
 */
export function LegalSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:block">
      <nav
        aria-label="Rechtliche Seiten"
        className="sticky top-8 max-h-[calc(100dvh-8rem)] overflow-y-auto pr-2"
      >
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-placeholder">
          Rechtliches
        </p>

        <ul className="flex flex-col gap-1 border-l border-border">
          {LEGAL_PAGES.map((page) => {
            const isActive =
              pathname === page.href || pathname?.startsWith(`${page.href}/`);

            return (
              <li key={page.slug}>
                <Link
                  href={page.href}
                  aria-current={isActive ? "page" : undefined}
                  className="-ml-px block border-l-2 border-transparent py-2 pl-4 pr-2 text-sm leading-snug text-text-secondary transition-colors hover:border-text-primary hover:text-text-primary aria-[current=page]:border-text-primary aria-[current=page]:font-medium aria-[current=page]:text-text-primary"
                >
                  {page.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}