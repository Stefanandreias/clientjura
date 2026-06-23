// app/(site)/news/page.tsx
// Juravia News — index skeleton. Frontend-only placeholder: no backend, no API,
// no article data yet. The article list area is intentionally empty.

import type { Metadata } from "next";

const CONTAINER = "w-full mx-auto max-w-350 px-5 sm:px-8";

export const metadata: Metadata = {
  title: "Juravia News | Juravia",
  description:
    "Aktuelle Beiträge und Informationen rund um Recht, Kanzleien und Beratung in Österreich.",
};

export default function NewsIndexPage() {
  return (
    <main className="bg-white text-fg">
      <section className={`${CONTAINER} py-16 md:py-20`}>
        <header className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-primar md:text-4xl">
            Juravia News
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-text-secondary">
            Aktuelle Beiträge und Informationen rund um Recht, Kanzleien und
            Beratung in Österreich.
          </p>
        </header>

        {/* Placeholder area for the future article list (no content yet). */}
        <div
          className="mt-10 rounded-2xl border border-dashed border-border-light p-10 text-center text-sm text-placeholder"
          aria-label="Beitragsliste folgt"
        >
          Hier erscheinen in Kürze die Beiträge.
        </div>
      </section>
    </main>
  );
}
