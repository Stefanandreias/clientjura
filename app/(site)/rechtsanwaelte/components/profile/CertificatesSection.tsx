"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PublicVendorCertificate } from "@/lib/services/lawyers/types";

// ==========================================
// HELPERS & CONSTANTS
// ==========================================
const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("de-AT", {
    month: "short",
    year: "numeric",
  }).format(date);
};

const getFileName = (url: string) => {
  if (!url) return "document";
  const parts = url.split("/");
  return parts[parts.length - 1].split("?")[0] || "document";
};

const AWARD_ICON = (
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0"
  />
);

const CHEVRON_LEFT = <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />;
const CHEVRON_RIGHT = <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />;

interface CertificatesSectionProps {
  certificates: PublicVendorCertificate[];
}

export default function CertificatesSection({ certificates }: CertificatesSectionProps) {
  const [selectedCert, setSelectedCert] = useState<PublicVendorCertificate | null>(null);

  // Carousel State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);
  const [isMounted, setIsMounted] = useState(false);

  // Handle Resize logic
  useEffect(() => {
    setIsMounted(true);
    const handleResize = () => setItemsPerView(window.innerWidth < 768 ? 2 : 3);
    
    handleResize(); // Initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Determine navigation limits
  const totalItems = certificates?.length || 0;
  const maxIndex = Math.max(0, totalItems - itemsPerView);
  const hasMultiplePages = totalItems > itemsPerView;

  // Auto-clamp index on resize (prevents empty view when going Mobile -> Desktop)
  useEffect(() => {
    if (currentIndex > maxIndex) setCurrentIndex(maxIndex);
  }, [itemsPerView, maxIndex, currentIndex]);

  // Styles calculation
  const itemWidthStyle = itemsPerView === 2 ? "calc(50% - 6px)" : "calc(33.333% - 8px)";

  return (
    <div className="max-w-4xl mx-auto">
      {/* SECTION HEADER */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-text-primary">Zertifikate und Diplome</h2>
          {totalItems > 0 && (
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-gray-100 text-xs font-medium text-placeholder">
              {totalItems}
            </span>
          )}
        </div>

        {/* Carousel Arrows */}
        {hasMultiplePages && (
          <div className="flex gap-2">
            <button
              onClick={() => currentIndex > 0 && setCurrentIndex((p) => p - 1)}
              disabled={currentIndex === 0}
              className={`w-8 h-8 flex items-center justify-center rounded-full border transition-all ${
                currentIndex === 0
                  ? "border-gray-100 text-gray-300 cursor-not-allowed"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 cursor-pointer"
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                {CHEVRON_LEFT}
              </svg>
            </button>
            <button
              onClick={() => currentIndex < maxIndex && setCurrentIndex((p) => p + 1)}
              disabled={currentIndex >= maxIndex}
              className={`w-8 h-8 flex items-center justify-center rounded-full border transition-all ${
                currentIndex >= maxIndex
                  ? "border-gray-100 text-gray-300 cursor-not-allowed"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 cursor-pointer"
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                {CHEVRON_RIGHT}
              </svg>
            </button>
          </div>
        )}
      </div>

      {!certificates || certificates.length === 0 ? (
        <div className="pt-4">
          <p className="text-sm text-placeholder">Es sind keine Zertifikate hinzugefügt.</p>
        </div>
      ) : (
        <div className="pt-2 overflow-hidden">
          <motion.div
            className="flex gap-3"
            initial={false}
            animate={{ x: `calc(-${currentIndex} * (${itemWidthStyle} + 12px))` }}
            transition={{ type: "tween", ease: "easeInOut", duration: 0.4 }}
          >
            {certificates.map((cert) => (
              /* OPTIMIZATION: Merged outer motion.div with inner visual div to remove extra nesting */
              <motion.div
                key={cert.id}
                className="group cursor-pointer shrink-0 h-full bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all duration-300 p-4 flex flex-col hover:border-amber-200 hover:shadow-lg hover:shadow-amber-50"
                style={{ width: isMounted ? itemWidthStyle : "100%" }}
                onClick={() => setSelectedCert(cert)}
              >
                {/* Icon */}
                <div className="w-10 h-10 rounded-xl bg-linear-to-br from-amber-50 to-orange-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    {AWARD_ICON}
                  </svg>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="font-medium text-text-primary text-sm line-clamp-2 transition-colors leading-snug group-hover:text-amber-600">
                    {cert.title}
                  </h3>
                  <p className="text-xs text-placeholder mt-1 line-clamp-2 leading-relaxed">
                    {cert.details || "Keine Beschreibung verfügbar"}
                  </p>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    {cert.status === "pending" ? "Ausstehend" : "Aktiv"}
                  </span>
                  <span className="text-xs text-gray-400">{formatDate(cert.created_at)}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}

      {/* MODAL */}
      <AnimatePresence>
        {selectedCert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCert(null)}
            />
            <motion.div
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden z-10"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="relative p-6 pb-0">
                <button
                  onClick={() => setSelectedCert(null)}
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors outline-none"
                >
                  <svg className="w-4 h-4 text-placeholder" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-amber-50 to-orange-100 flex items-center justify-center mb-4">
                  <svg className="w-7 h-7 text-amber-600" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    {AWARD_ICON}
                  </svg>
                </div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-[#222] leading-snug">{selectedCert.title}</h3>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success bg-emerald-50 px-2.5 py-1 rounded-full shrink-0">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Aktiv
                  </span>
                </div>
              </div>
              <div className="px-6 py-4">
                <p className="text-sm text-placeholder leading-relaxed">
                  {selectedCert.details || "Dieses Zertifikat hat keine zusätzlichen Details."}
                </p>
                <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-sm text-placeholder">
                    <svg className="w-4 h-4 text-placeholder" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Hinzugefügt am {formatDate(selectedCert.created_at)}</span>
                  </div>
                  {selectedCert.file && (
                    <div className="flex items-center gap-2 text-sm text-placeholder">
                      <svg className="w-4 h-4 text-placeholder" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                      </svg>
                      <span className="truncate max-w-62.5">Datei: {getFileName(selectedCert.file)}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-6 pt-2">
                <a
                  href={selectedCert.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#222] hover:bg-[#333] text-white text-sm font-medium rounded-xl transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                  </svg>
                  Datei öffnen
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}