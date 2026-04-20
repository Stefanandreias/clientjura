// app/help/(legal)/_components/LegalSection.tsx
import type { ReactNode } from "react";

type LegalSectionProps = {
  /** Must match an id from _data/legal-nav.ts anchors */
  id: string;
  /** Section heading (rendered as <h2>) */
  title: string;
  children: ReactNode;
};

/**
 * Semantic <section> wrapper with anchor support.
 * Used inside all legal pages for consistent structure & SEO.
 */
export function LegalSection({ id, title, children }: LegalSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24">
      <h2
        id={`${id}-heading`}
        className="mb-4 text-xl font-semibold tracking-tight text-text-primary lg:text-2xl"
      >
        {title}
      </h2>
      <div className="space-y-4 text-[0.95rem] leading-relaxed text-text-secondary [&_a]:text-broadscrumbs [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-text-primary [&_strong]:font-semibold [&_strong]:text-text-primary">
        {children}
      </div>
    </section>
  );
}