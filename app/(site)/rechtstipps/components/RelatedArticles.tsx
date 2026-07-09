// app/(site)/rechtstipps/components/RelatedArticles.tsx
// Server component. A titled grid of article cards — used for "related" and
// "more from this lawyer". Aligned to the same container as everything else.

import Link from "next/link";
import type { UiArticleCard } from "../data";
import { ArticleCard } from "./ArticleCard";

export function RelatedArticles({
  id,
  heading,
  articles,
  viewAll,
}: {
  id: string;
  heading: string;
  articles: UiArticleCard[];
  viewAll?: { href: string; label: string };
}) {
  if (!articles.length) return null;
  return (
    <section aria-labelledby={id}>
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 id={id} className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
          {heading}
        </h2>
        {viewAll && (
          <Link href={viewAll.href} className="text-sm font-semibold text-header hover:underline">
            {viewAll.label}
          </Link>
        )}
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <ArticleCard key={a.slug} article={a} />
        ))}
      </div>
    </section>
  );
}
