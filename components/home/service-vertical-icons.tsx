// components/home/service-vertical-icons.tsx
//
// Decorative line icons for the service-vertical switcher (ServiceVerticalNav).
// Each icon is `aria-hidden` (purely decorative — the label carries meaning),
// uses `currentColor` so it inherits the link's text color, and accepts a
// `className` for sizing (the nav passes `size-5 shrink-0`).
//
// Style: simple stroked icons. No gavel / heavy legal clichés, no emoji,
// no image files.

import * as React from "react";

type IconProps = { className?: string };

const baseProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": "true" as const,
  focusable: false,
};

/** Rechtsanwälte — balance scale (justice, without a gavel). */
export function LawyersIcon({ className }: IconProps) {
  return (
    <svg className={className} {...baseProps}>
      <path d="M12 3.5v17" />
      <path d="M7.5 20.5h9" />
      <path d="M5 7l7-1.8L19 7" />
      <path d="M5 7 2.8 12.2a2.6 2.6 0 0 0 4.4 0L5 7Z" />
      <path d="M19 7l-2.2 5.2a2.6 2.6 0 0 0 4.4 0L19 7Z" />
    </svg>
  );
}

/** Notare — document with an official check/seal. */
export function NotariesIcon({ className }: IconProps) {
  return (
    <svg className={className} {...baseProps}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13.5l2 2 4-4" />
    </svg>
  );
}

/** Steuerberater — calculator (screen + keys). */
export function TaxAdvisorsIcon({ className }: IconProps) {
  return (
    <svg className={className} {...baseProps}>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 7h8" />
      <path d="M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" />
    </svg>
  );
}

/** Buchhalter — stacked coins / ledger balance. */
export function AccountantsIcon({ className }: IconProps) {
  return (
    <svg className={className} {...baseProps}>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
      <path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" />
    </svg>
  );
}
