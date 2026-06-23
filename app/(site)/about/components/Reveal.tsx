"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Pornește animația la mount (hero) în loc de la scroll-in-view. */
  immediate?: boolean;
  /** Întârziere în secunde pentru efect de stagger. */
  delay?: number;
  className?: string;
  /** Element HTML randat (default div). */
  as?: "div" | "li" | "section" | "span";
};

/**
 * Wrapper mic și performant pentru reveal-uri subtile (fade + slide-up).
 * Conținutul vine din Server Component (children pass-through), deci doar
 * acest wrapper este client — restul paginii rămâne server-rendered.
 * Respectă prefers-reduced-motion: fără transformări dacă userul cere asta.
 */
export default function Reveal({
  children,
  immediate = false,
  delay = 0,
  className,
  as = "div",
}: RevealProps) {
  const reduce = useReducedMotion();

  const variants: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, delay, ease: [0.21, 0.47, 0.32, 0.98] },
    },
  };

  const MotionTag = motion[as];

  return (
    <MotionTag
      className={className}
      variants={variants}
      initial="hidden"
      {...(immediate
        ? { animate: "show" }
        : { whileInView: "show", viewport: { once: true, margin: "-80px" } })}
    >
      {children}
    </MotionTag>
  );
}
