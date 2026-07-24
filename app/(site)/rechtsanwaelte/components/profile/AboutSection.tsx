"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

type AboutSectionProps = {
  bio?: string | null;
};

const MAX_COLLAPSED_HEIGHT = 225; // Maximum height before showing "Read more"

export function AboutSection({ bio }: AboutSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [needsExpand, setNeedsExpand] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState<number | "auto">("auto");
  const contentRef = useRef<HTMLParagraphElement>(null);

  // Check if content is taller than max collapsed height
  useEffect(() => {
    if (contentRef.current) {
      const contentHeight = contentRef.current.scrollHeight;
      
      if (contentHeight > MAX_COLLAPSED_HEIGHT) {
        // Content is longer than max — needs expand button
        setNeedsExpand(true);
        setCollapsedHeight(MAX_COLLAPSED_HEIGHT);
      } else {
        // Content fits — use actual height, no expand needed
        setNeedsExpand(false);
        setCollapsedHeight(contentHeight);
      }
    }
  }, [bio]);

  // If no bio, show just "-"
  if (!bio?.trim()) {
    return (
      <section>
        <p className="text-sm text-text-primary">-</p>
      </section>
    );
  }

  return (
    <section className="space-y-1">
      <div className="relative">
        <motion.div
          initial={false}
          animate={{ height: isOpen ? "auto" : collapsedHeight }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <p
            ref={contentRef}
            className="text-sm leading-relaxed text-text-primary whitespace-pre-line"
          >
            {bio}
          </p>
        </motion.div>

        {/* Gradient overlay when collapsed */}
        {!isOpen && needsExpand && (
          <div className="absolute bottom-0 left-0 right-0 h-10 bg-linear-to-t from-white to-transparent pointer-events-none" />
        )}
      </div>

      {/* Only show button if content needs expanding */}
      {needsExpand && (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary transition-colors cursor-pointer group"
        >
          <span>{isOpen ? "Weniger anzeigen" : "Mehr lesen"}</span>
          <motion.span
            initial={false}
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="inline-flex"
          >
            <ChevronDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
          </motion.span>
        </button>
      )}
    </section>
  );
}
