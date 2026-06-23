"use client";

import { motion, useReducedMotion } from "framer-motion";

/* Ilustrația statică a filtrelor (public/assets/filters.svg), revelată o singură
   dată când secțiunea intră în viewport. Fără bucle/intervale, fără animarea
   elementelor interne ale SVG-ului. Respectă prefers-reduced-motion. */

export default function FilterShowcase() {
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.div
      className="relative mx-auto w-full max-w-xl"
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      {/* glow subtil în spate */}
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-header/10 via-transparent to-success/10 blur-2xl" />

      {/* aspect-ratio fix (631:499) → fără CLS; proporțiile naturale păstrate */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/filters.svg"
        alt="Illustration der Filterfunktionen von Juravia"
        width={631}
        height={499}
        className="h-auto w-full"
        style={{ aspectRatio: "631 / 499" }}
        loading="lazy"
        decoding="async"
      />
    </motion.div>
  );
}
