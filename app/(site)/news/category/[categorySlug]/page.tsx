// app/(site)/news/category/[categorySlug]/page.tsx
// Category listing skeleton. Frontend-only placeholder: no backend, no API, no
// filtering and no articles yet. The category slug is shown for dev context.

import type { Metadata } from "next";

const CONTAINER = "w-full mx-auto max-w-350 px-5 sm:px-8";

type PageProps = {
  params: Promise<{ categorySlug: string }>;
};

export const metadata: Metadata = {
  title: "Kategorie | Juravia News",
  description: "Beiträge nach Kategorie auf Juravia News.",
};

export default async function NewsCategoryPage({ params }: PageProps) {
  const { categorySlug } = await params;

  return (
    <main className="bg-white text-fg">
      <section className={`${CONTAINER} py-16 md:py-20`}>
        <h1 className="text-3xl font-bold tracking-tight text-primar md:text-4xl">
          Kategorie
        </h1>

        {/* Dev-only context: which category slug routed here. No articles yet. */}
        <p className="mt-4 text-sm text-placeholder">
          Kategorie-Slug: <code className="font-mono">{categorySlug}</code>
        </p>

        <div
          className="mt-10 rounded-2xl border border-dashed border-border-light p-10 text-center text-sm text-placeholder"
          aria-label="Beiträge dieser Kategorie folgen"
        >
          Hier erscheinen in Kürze die Beiträge dieser Kategorie.
        </div>
      </section>
    </main>
  );
}
