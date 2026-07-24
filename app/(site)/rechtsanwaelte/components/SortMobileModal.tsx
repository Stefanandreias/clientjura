// app/(site)/avocati/components/SortMobileModal.tsx
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface SortMobileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (url: string) => void;
}

type SortValue = "relevance" | "price_from" | "-price_from";

const sortOptions: { value: SortValue; label: string }[] = [
  { value: "relevance", label: "Relevanz" },
  { value: "-price_from", label: "Höchster Preis" },
  { value: "price_from", label: "Niedrigster Preis" },
];

export function SortMobileModal({ isOpen, onClose, onNavigate }: SortMobileModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // determinăm sort-ul curent din URL
  const getInitialSelected = (): SortValue => {
    const current = searchParams.get("sort");
    if (current === "price_from") return "price_from";
    if (current === "-price_from") return "-price_from";
    return "relevance"; // default = Relevanță (fără sort)
  };

  const [selected, setSelected] = useState<SortValue>(getInitialSelected);

  // când se schimbă isOpen de la false -> true, componenta se remontează
  // și getInitialSelected va rula din nou, deci sync cu URL

  // lock scroll pe body când e deschis modalul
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

  const handleOptionClick = (value: SortValue) => {
    setSelected(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value === "relevance") {
      // la Relevanță, scoatem `sort` ca pe desktop
      params.delete("sort");
    } else {
      params.set("sort", value);
    }

    // resetăm pagina la 1
    params.delete("page");

    const query = params.toString();
    const url = query ? `${pathname}?${query}` : pathname;

    if (onNavigate) {
      onNavigate(url);
    } else {
      router.push(url, { scroll: false });
    }

    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* BACKDROP cu fade */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          />

          {/* BOTTOM SHEET full width, stil Booking */}
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{
              duration: 0.35,
              ease: [0.22, 0.61, 0.36, 1], // cubic-bezier smooth
            }}
          >
            <div className="w-full rounded-t-3xl bg-white px-4 pb-6 pt-4 shadow-[0_-4px_16px_0_rgba(0,0,0,0.35)]">
              {/* HEADER */}
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[17px] font-semibold text-text-primary">
                  Sortieren nach
                </h2>
                <button
                  onClick={onClose}
                  type="button"
                  aria-label="Schließen"
                  className="flex h-9 w-9 items-center justify-center rounded-xs hover:bg-gray-100 active:bg-neutral-100"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width="18px"
                  >
                    <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z"></path>
                  </svg>
                </button>
              </div>

              {/* OPTIONS */}
              <div className="space-y-3 text-[15px] text-text-primary">
                {sortOptions.map((option) => {
                  const isActive = selected === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleOptionClick(option.value)}
                      className="flex w-full items-center gap-1 py-1 text-left"
                    >
                      {/* Radio înainte */}
                      <span
                        className={[
                          "flex h-6 w-6 items-center mr-1.5 justify-center rounded-full border",
                          isActive
                            ? "border-[#00852f]"
                            : "border-neutral-400",
                        ].join(" ")}
                      >
                        {isActive && (
                          <span className="h-2.5 w-2.5 rounded-full bg-[#00852f]" />
                        )}
                      </span>

                      {/* Text */}
                      <span className="flex-1">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
