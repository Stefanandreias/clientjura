// app/(site)/news/[slug]/page.tsx
// Article detail skeleton. Frontend-only placeholder: no backend, no API, no
// article body yet. The slug is shown solely for development context.

import type { Metadata } from "next";

const CONTAINER = "w-full mx-auto max-w-3xl px-5 sm:px-8";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const metadata: Metadata = {
  title: "Beitrag | Juravia News",
  description: "Beitrag auf Juravia News.",
};

export default async function NewsArticlePage({ params }: PageProps) {
  const { slug } = await params;

  return (
    <main className="bg-white text-fg">
      <section className={`${CONTAINER} py-16 md:py-20`}>
        <h1 className="text-3xl font-bold tracking-tight text-primar md:text-4xl">
          Beitrag
        </h1>

        {/* Dev-only context: which slug routed here. No article body yet. */}
        <p className="mt-4 text-sm text-placeholder">
          Slug: <code className="font-mono">{slug}</code>
        </p>

        <div
          className="mt-10 rounded-2xl border border-dashed border-border-light p-10 text-center text-sm text-placeholder"
          aria-label="Beitragsinhalt folgt"
        >
          Der Inhalt dieses Beitrags folgt in Kürze.
        </div>
      </section>
    </main>
  );
}
