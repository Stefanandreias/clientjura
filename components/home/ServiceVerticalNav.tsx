// components/home/ServiceVerticalNav.tsx
//
// Booking-style cross-product switcher for Juravia's service verticals,
// rendered slightly above the hero search input. It is intentionally inert
// today: only "Rechtsanwälte" is enabled, so with fewer than 2 live verticals
// the component returns `null` and the homepage is visually unchanged.
//
// When 2+ verticals are enabled (in lib/config/service-verticals.ts) this
// renders a single non-wrapping row of pill links — native horizontal scroll
// on mobile (no arrows/dots), no dropdown, no select, no Framer Motion.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ENABLED_SERVICE_VERTICALS,
  type ServiceVertical,
} from "@/lib/config/service-verticals";

/** Whether the given vertical matches the current route (for aria-current). */
function isActiveVertical(
  pathname: string | null,
  vertical: ServiceVertical
): boolean {
  if (!pathname) return false;
  if (vertical.href === "/") return pathname === "/";
  return (
    pathname === vertical.href || pathname.startsWith(`${vertical.href}/`)
  );
}

export default function ServiceVerticalNav() {
  const pathname = usePathname();

  // Show the switcher whenever there is at least one live vertical. Today that
  // is just "Rechtsanwälte", which renders as a single active pill. Only an
  // empty set (no enabled verticals) renders nothing.
  if (ENABLED_SERVICE_VERTICALS.length === 0) return null;

  return (
    <nav aria-label="Dienstleistung auswählen" className="mb-4">
      <ul
        role="menubar"
        className="flex flex-row list-none m-0 p-0 relative gap-2 overflow-x-auto hide-scrollbar"
      >
        {ENABLED_SERVICE_VERTICALS.map((vertical) => {
          const active = isActiveVertical(pathname, vertical);
          const Icon = vertical.icon;

          return (
            <li
              key={vertical.key}
              role="none"
              className="relative inline-block shrink-0 select-none whitespace-nowrap text-center"
            >
              <Link
                href={vertical.href}
                role="menuitem"
                aria-label={vertical.ariaLabel ?? vertical.label}
                aria-current={active ? "page" : undefined}
                className={`juravia-tab-transition flex h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium leading-5 no-underline ${
                  active
                    ? "border-[#005C4B] bg-white text-[#005C4B]"
                    : "border-transparent bg-transparent text-[#1A1A1A] hover:bg-[#F6F8F7]"
                }`}
              >
                <Icon className="size-5 shrink-0" />
                <span>{vertical.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
