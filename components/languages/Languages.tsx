"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import React from "react";

export type LangCode = "ro" | "en" | "fr" | "it" | "de" | "es";

type LanguagesProps = {
  open: boolean;
  current: LangCode;
  onClose: () => void;
  onSelect: (code: LangCode) => void;
};

const ITEMS: Array<{ code: LangCode; label: string; flag: string }> = [
  { code: "ro", label: "Română",  flag: "/assets/flags/ro.png" },
  { code: "en", label: "English",  flag: "/assets/flags/en.png" }, // ← folosește en.png, nu gb
  { code: "fr", label: "Français", flag: "/assets/flags/fr.png" },
  { code: "it", label: "Italiano", flag: "/assets/flags/it.png" },
  { code: "de", label: "Deutsch",  flag: "/assets/flags/de.png" },
  { code: "es", label: "Español",  flag: "/assets/flags/es.png" },
];

export default function Languages({ open, current, onClose, onSelect }: LanguagesProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-10000"
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* scrim */}
          <button
            aria-label="Închide"
            className="absolute inset-0 bg-black/40"
            onClick={onClose}
          />

          {/* panel */}
          <motion.div
            className="absolute inset-x-0 top-10 mx-auto w-[min(720px,96vw)] rounded-2xl bg-white shadow-2xl"
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.12 }}
          >
            <div className="flex items-center justify-between px-5 py-4">
              <h2 className="text-xl font-semibold">Alegeți limba</h2>
              <button
                onClick={onClose}
                aria-label="Închide"
                className="rounded p-2 hover:bg-gray-100"
              >
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1 border-t px-4 py-3 sm:grid-cols-2 lg:grid-cols-3">
              {ITEMS.map((it) => {
                const selected = it.code === current;
                return (
                  <button
                    key={it.code}
                    onClick={() => onSelect(it.code)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-gray-50
                      ${selected ? "ring-2 ring-[#0a2d1d] ring-offset-0 bg-gray-50" : ""}`}
                  >
                    <Image
                      src={it.flag}
                      alt={it.label}
                      width={24}
                      height={24}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                    <span className="font-medium">{it.label}</span>
                    {selected && (
                      <span className="ml-auto text-[#0a2d1d]">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="px-5 pb-4 pt-2 text-sm text-gray-600">
              * momentan UI static (fără schimbare reală de limbă)
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
