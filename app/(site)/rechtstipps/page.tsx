// app/(site)/rechtstipps/page.tsx
// Rechtstipps — server-rendered editorial index. Filtering (?q=, ?kategorie=)
// happens server-side via searchParams. No client components, no Framer Motion.

import type { Metadata } from "next";
import Link from "next/link";

import {
  SITE_URL,
  SECTION_PATH,
  SECTION_LABEL,
  SECTION_TAGLINE,
  CONTAINER,
  buildBlogJsonLd,
  buildBreadcrumbJsonLd,
} from "./seo";
import { categoryNameFrom } from "./data";
import {
  getCategories,
  getArticles,
  getFeaturedArticle,
  getPopularArticles,
  getTopAuthors,
} from "./api";
import { FeaturedArticle } from "./components/FeaturedArticle";
import { ArticleCard } from "./components/ArticleCard";
import { LegalUpdatesCTA } from "./components/LegalUpdatesCTA";
import { RechtstippsSidebar } from "./components/RechtstippsSidebar";

const META_DESCRIPTION =
  "Verständliche Artikel zu häufigen Rechtsfragen in Österreich — geschrieben von geprüften Anwältinnen und Anwälten. Nach Rechtsgebiet filtern und durchsuchen.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SECTION_TAGLINE} | Juravia`,
  description: META_DESCRIPTION,
  alternates: { canonical: SECTION_PATH },
  openGraph: {
    type: "website",
    url: SECTION_PATH,
    title: `${SECTION_TAGLINE} | Juravia`,
    description: META_DESCRIPTION,
    siteName: "Juravia",
    locale: "de_AT",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SECTION_TAGLINE} | Juravia`,
    description: META_DESCRIPTION,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
};

type PageProps = {
  searchParams: Promise<{ q?: string; kategorie?: string }>;
};

function buildHref(kategorie: string, q: string): string {
  const sp = new URLSearchParams();
  if (kategorie) sp.set("kategorie", kategorie);
  if (q) sp.set("q", q);
  const s = sp.toString();
  return s ? `${SECTION_PATH}?${s}` : SECTION_PATH;
}

export default async function RechtstippsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const activeCat = params.kategorie ?? "";
  const isFiltered = Boolean(q || activeCat);

  // All data fetched server-side (API key never reaches the browser). The
  // featured + sidebar widgets are only loaded for the default (unfiltered)
  // index — searching / category browsing keeps the result feed focused.
  const [categories, list, featured, popular, topAuthors] = await Promise.all([
    getCategories(),
    getArticles({ q, category: activeCat }),
    isFiltered ? Promise.resolve(null) : getFeaturedArticle(),
    isFiltered ? Promise.resolve([]) : getPopularArticles(3),
    isFiltered ? Promise.resolve([]) : getTopAuthors(10),
  ]);

  // Show at most 9 cards in the "Neueste Rechtstipps" feed (list.count still
  // reflects the true total from the backend).
  const articles = list.items.slice(0, 9);
  const blogJsonLd = buildBlogJsonLd(articles);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Startseite", path: "/" },
    { name: SECTION_LABEL, path: SECTION_PATH },
  ]);

  const listHeading = activeCat
    ? categoryNameFrom(categories, activeCat)
    : q
      ? `Suchergebnisse für „${q}“`
      : "Neueste Rechtstipps";

  return (
    <main className="bg-white text-text-primary">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      {/* ── Hero ── */}
      <section aria-labelledby="rt-title" className={`${CONTAINER} pt-8 pb-10 sm:pt-10`}>
        <nav aria-label="Brotkrümelnavigation" className="mb-6">
          <ol className="flex items-center gap-1.5 text-[13px] text-placeholder">
            <li>
              <Link href="/" className="transition-colors hover:text-header">
                Startseite
              </Link>
            </li>
            <li aria-hidden="true" className="text-border">/</li>
            <li>
              <span aria-current="page" className="font-medium text-text-primary">
                {SECTION_LABEL}
              </span>
            </li>
          </ol>
        </nav>

        <h1
          id="rt-title"
          className="max-w-3xl text-[clamp(28px,4.5vw,40px)] font-bold leading-[1.1] tracking-tight text-text-primary"
        >
          {SECTION_TAGLINE}
        </h1>
        <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-placeholder sm:text-[17px]">
          Verständliche Artikel zu häufigen Rechtsfragen — geschrieben von
          Juristinnen und Juristen.
        </p>

        {/* Search (server-compatible GET form) */}
        <form action={SECTION_PATH} method="get" role="search" className="mt-6 flex max-w-xl items-stretch gap-2">
          <label htmlFor="rt-q" className="sr-only">
            Rechtstipps durchsuchen
          </label>
          {activeCat && <input type="hidden" name="kategorie" value={activeCat} />}
          <div className="relative min-w-0 flex-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-placeholder"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4-4" />
            </svg>
            <input
              id="rt-q"
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Nach Rechtsthemen, Artikeln oder Fragen suchen"
              className="h-12 w-full rounded-sm border border-border bg-white pl-11 pr-4 text-[15px] text-text-primary placeholder:text-placeholder focus:border-header focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            />
          </div>
          {/* Same visual style as the homepage search button (CSS-only). */}
          <button
            type="submit"
            className="h-12 px-8 bg-btn-search hover:bg-btn-search-border border border-border-search text-txt-btn rounded-sm font-semibold text-base transition-all shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap"
          >
            Suchen
          </button>
        </form>

        {/* Category navigation — single row, horizontal scroll (no wrap) */}
        <nav
          aria-label="Rechtsgebiete"
          className="hide-scrollbar mt-5 flex flex-nowrap gap-2 overflow-x-auto pb-1"
        >
          <Link
            href={buildHref("", q)}
            aria-current={!activeCat ? "true" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13.5px] no-underline transition-colors ${
              !activeCat
                ? "border-header bg-filterbg font-medium text-header"
                : "border-border bg-white font-medium text-placeholder hover:border-header hover:text-header"
            }`}
          >
            Alle
          </Link>
          {categories.map((c) => {
            const active = activeCat === c.slug;
            return (
              <Link
                key={c.slug}
                href={buildHref(c.slug, q)}
                aria-current={active ? "true" : undefined}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13.5px] no-underline transition-colors ${
                  active
                    ? "border-header bg-filterbg font-medium text-header"
                    : "border-border bg-white font-medium text-placeholder hover:border-header hover:text-header"
                }`}
              >
                {c.name}
              </Link>
            );
          })}
        </nav>
      </section>

      {/* ── Featured (default index only) ── */}
      {!isFiltered && featured && (
        <section aria-label="Empfohlener Artikel" className={`${CONTAINER} pb-12`}>
          <FeaturedArticle article={featured} />
        </section>
      )}

      {/* ── Article feed + desktop sidebar ── */}
      <section aria-labelledby="rt-list-h" className={`${CONTAINER} pb-14`}>
        <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-10">
          {/* Main feed (left) */}
          <div className="min-w-0">
            <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-border pb-4">
              <h2 id="rt-list-h" className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
                {listHeading}
              </h2>
              <span className="shrink-0 text-sm text-placeholder">{list.count} Artikel</span>
            </div>

            {articles.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border-light p-12 text-center text-sm text-placeholder">
                Keine Artikel gefunden. Versuchen Sie einen anderen Suchbegriff
                oder ein anderes Rechtsgebiet.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
                {articles.map((a) => (
                  <ArticleCard key={a.slug} article={a} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar (wide desktop only — keeps the 3-column feed uncramped) */}
          <aside aria-label="Weitere Rechtstipps" className="hidden xl:block">
            <RechtstippsSidebar popular={popular} topAuthors={topAuthors} />
          </aside>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className={`${CONTAINER} pb-16`}>
        <LegalUpdatesCTA />
      </section>
    </main>
  );
}
