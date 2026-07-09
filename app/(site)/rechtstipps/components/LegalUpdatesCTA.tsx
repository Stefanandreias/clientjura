// app/(site)/rechtstipps/components/LegalUpdatesCTA.tsx
// Server component. A calm, light legal-updates CTA. Green is used only as a
// small accent (eyebrow + button), never as a heavy block. No client logic.

import Link from "next/link";

export function LegalUpdatesCTA() {
  return (
    <section aria-labelledby="rt-cta-h" className="rounded-2xl border border-border bg-white p-7 sm:p-9">
      <div className="grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-header">
            Rechts-Updates
          </p>
          <h2
            id="rt-cta-h"
            className="mt-2 text-[clamp(20px,2.4vw,26px)] font-bold leading-tight tracking-tight text-text-primary"
          >
            Verständliche Rechtstipps, regelmäßig.
          </h2>
          <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-placeholder">
            Neue Artikel und Einordnungen von geprüften Anwält:innen — kompakt
            zusammengefasst.
          </p>
        </div>

        {/* Server-compatible form: posts to a static route as GET. No client state. */}
        <form action="/rechtstipps" method="get" className="flex flex-wrap gap-2.5">
          <label htmlFor="rt-newsletter-email" className="sr-only">
            E-Mail-Adresse
          </label>
          <input
            id="rt-newsletter-email"
            type="email"
            name="newsletter"
            autoComplete="email"
            placeholder="ihre@email.at"
            className="h-12 min-w-[180px] flex-1 rounded-xl border border-border bg-white px-4 text-[15px] text-text-primary placeholder:text-placeholder focus:border-header focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          />
          <button
            type="submit"
            className="h-12 shrink-0 rounded-xl bg-header px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-primar"
          >
            Abonnieren
          </button>
        </form>
      </div>
    </section>
  );
}
