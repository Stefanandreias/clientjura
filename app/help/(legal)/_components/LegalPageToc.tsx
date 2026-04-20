// app/help/(legal)/_components/LegalPageToc.tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LegalAnchor } from "../_data/legal-nav";

type LegalPageTocProps = {
  anchors: readonly LegalAnchor[];
};

/**
 * Mobile-only floating ToC button + bottom sheet drawer.
 * Tracks the currently visible section via IntersectionObserver.
 * Hidden on desktop (lg+) — sidebar provides navigation there.
 */
export function LegalPageToc({ anchors }: LegalPageTocProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const sheetRef = useRef<HTMLDivElement>(null);

  // ─── IntersectionObserver: track visible section ───
  useEffect(() => {
    const elements = anchors
      .map((a) => document.getElementById(a.id))
      .filter(Boolean) as HTMLElement[];

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Find the first section that's intersecting
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-112px 0px -60% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [anchors]);

  // ─── Body scroll lock when open ───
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

  // ─── Close on Escape ───
  useEffect(() => {
    if (!isOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen]);

  // ─── Smooth scroll to anchor + close ───
  const handleAnchorClick = useCallback(
    (id: string) => {
      setIsOpen(false);
      // Small delay to let the drawer close before scrolling
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    },
    []
  );

  // ─── Find current section index for progress ───
  const activeIndex = anchors.findIndex((a) => a.id === activeId);
  const progress =
    anchors.length > 1 && activeIndex >= 0
      ? Math.round(((activeIndex + 1) / anchors.length) * 100)
      : 0;

  return (
    <div className="lg:hidden">
      {/* ─── Floating trigger button ─── */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Inhaltsverzeichnis öffnen"
        className="fixed bottom-6 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface text-text-primary transition-transform active:scale-95"
        style={{
          /* Subtle ring showing progress */
          background: `conic-gradient(var(--color-header) ${progress}%, var(--color-surface) ${progress}%)`,
        }}
      >
        {/* Inner circle */}
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-base font-semibold">
          §
        </span>
      </button>

      {/* ─── Backdrop ─── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] transition-opacity"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ─── Bottom sheet ─── */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label="Inhaltsverzeichnis"
        className={`fixed inset-x-0 bottom-0 z-50 transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto max-w-lg rounded-t-3xl border-t border-x border-border bg-surface pb-[env(safe-area-inset-bottom)]">
          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="h-1 w-10 rounded-full bg-border" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-5 pb-3 pt-1">
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-widest text-placeholder">
                Inhaltsverzeichnis
              </p>
              <p className="mt-0.5 text-xs text-placeholder">
                {activeIndex >= 0 ? activeIndex + 1 : "–"} von{" "}
                {anchors.length} Abschnitten
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Schließen"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-rect"
            >
              <CloseIcon />
            </button>
          </div>

          {/* Anchor list */}
          <nav className="max-h-[60dvh] overflow-y-auto overscroll-contain px-3 pb-5">
            <ol className="flex flex-col gap-0.5">
              {anchors.map((anchor, i) => {
                const isCurrent = anchor.id === activeId;
                const isPast = activeIndex >= 0 && i < activeIndex;

                return (
                  <li key={anchor.id}>
                    <button
                      type="button"
                      onClick={() => handleAnchorClick(anchor.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                        isCurrent
                          ? "bg-rect font-medium text-text-primary"
                          : "text-text-secondary hover:bg-rect hover:text-text-primary"
                      }`}
                    >
                      {/* Number indicator */}
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs tabular-nums transition-colors ${
                          isCurrent
                            ? "bg-header text-white font-semibold"
                            : isPast
                              ? "bg-border-light text-placeholder"
                              : "bg-transparent text-placeholder"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      {/* Label */}
                      <span className="leading-snug">{anchor.label}</span>

                      {/* Current indicator arrow */}
                      {isCurrent && (
                        <ChevronRightIcon className="ml-auto shrink-0 text-placeholder" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </div>
    </div>
  );
}

/* ─── SVG Icons ─── */

function CloseIcon() {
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
    >
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}