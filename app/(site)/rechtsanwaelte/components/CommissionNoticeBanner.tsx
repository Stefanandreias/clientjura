// app/(site)/rechtsanwaelte/components/CommissionNoticeBanner.tsx
"use client";

import { useState } from "react";
import Link from "next/link";

/**
 * Dismissible notice shown on the results page (general + per-city), directly
 * after the sort/filter row. Purely informational — mirrors the Booking-style
 * ranking notice, but tells users Juravia takes no booking commission.
 */
export function CommissionNoticeBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <section
      data-testid="banner-notice"
      role="note"
      className="relative mt-3 w-full rounded-[8px] border border-[#888888] bg-[#f5f5f5] p-2"
    >
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Hinweis schließen"
        className="juravia-banner-close-transition absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-[4px] bg-transparent align-middle hover:scale-110 hover:bg-[#e6e6e6]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z" />
        </svg>
      </button>

      <p className="pr-10 text-sm text-fg">
        Juravia erhebt keine Provision für Buchungen. Honorare und Konditionen
        werden von den Rechtsanwälten selbst festgelegt.{" "}
        <Link
          href="/help"
          className="font-medium text-focus underline underline-offset-2 hover:no-underline"
        >
          Mehr erfahren
        </Link>
      </p>
    </section>
  );
}
