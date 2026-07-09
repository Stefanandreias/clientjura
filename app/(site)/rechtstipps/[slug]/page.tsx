// app/(site)/rechtstipps/[slug]/page.tsx
// Rechtstipps — server-rendered article detail. Editorial reading layout:
// left table of contents + center article body. No client components, no
// Framer Motion. SEO-first: dynamic metadata + Article & Breadcrumb JSON-LD.

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";

import {
  SITE_URL,
  SECTION_PATH,
  SECTION_LABEL,
  CONTAINER,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
} from "../seo";
import { coverSrc, formatDate, LEGAL_DISCLAIMER } from "../data";
import { getArticleDetail } from "../api";
import { ArticleBody } from "../components/ArticleBody";
import { ArticleTableOfContents } from "../components/ArticleTableOfContents";
import { RelatedArticles } from "../components/RelatedArticles";
import { LegalUpdatesCTA } from "../components/LegalUpdatesCTA";
import { VerifiedLawyerBadge } from "../components/VerifiedLawyerBadge";
import { ShareBar } from "../components/ShareBar";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleDetail(slug);
  if (!article) {
    return { title: "Artikel nicht gefunden | Juravia", robots: { index: false, follow: true } };
  }
  const url = `${SECTION_PATH}/${article.slug}`;
  const title = `${article.title} | ${SECTION_LABEL}`;
  const author = article.author;
  const description = article.metaDescription || article.excerpt;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: url },
    keywords: article.tags,
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: "Juravia",
      locale: "de_AT",
      publishedTime: article.publishedAt || undefined,
      modifiedTime: article.updatedAt || undefined,
      authors: author ? [author.name] : undefined,
      section: article.categoryName,
      tags: article.tags,
      images: article.coverImage ? [article.coverImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: article.coverImage ? [article.coverImage] : undefined,
    },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  };
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticleDetail(slug);
  if (!article) notFound();

  const author = article.author;
  const catName = article.categoryName;
  const toc = article.toc;
  const related = article.related;
  const moreFromAuthor = article.moreFromAuthor;
  const categoryHref = `${SECTION_PATH}?kategorie=${article.categorySlug}`;
  const shareUrl = `${SITE_URL}${SECTION_PATH}/${article.slug}`;

  const articleJsonLd = buildArticleJsonLd(
    article,
    author?.name ?? "Juravia",
    catName,
    author?.profileUrl && author.profileUrl !== "#" ? author.profileUrl : undefined
  );
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Startseite", path: "/" },
    { name: SECTION_LABEL, path: SECTION_PATH },
    { name: catName, path: categoryHref },
    { name: article.title, path: `${SECTION_PATH}/${article.slug}` },
  ]);

  return (
    <main className="bg-white text-text-primary">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <article>
        <div className={CONTAINER}>
          <div className="lg:grid lg:grid-cols-[220px_minmax(0,760px)] lg:justify-center lg:gap-x-16">
            {/* ── Header (center column) ── */}
            <header className="pt-8 lg:col-start-2 lg:row-start-1 lg:pt-12">
              <nav aria-label="Brotkrümelnavigation" className="mb-6">
                <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-placeholder">
                  <li>
                    <Link href="/" className="transition-colors hover:text-header">Startseite</Link>
                  </li>
                  <li aria-hidden="true" className="text-border">/</li>
                  <li>
                    <Link href={SECTION_PATH} className="transition-colors hover:text-header">{SECTION_LABEL}</Link>
                  </li>
                  <li aria-hidden="true" className="text-border">/</li>
                  <li>
                    <Link href={categoryHref} className="transition-colors hover:text-header">{catName}</Link>
                  </li>
                </ol>
              </nav>

              <Link
                href={categoryHref}
                className="text-[12px] font-semibold uppercase tracking-[0.12em] text-header transition-colors hover:text-primar"
              >
                {catName}
              </Link>

              <h1 className="mt-3 text-[clamp(26px,3.6vw,38px)] font-bold leading-[1.14] tracking-tight text-text-primary">
                {article.title}
              </h1>
              <p className="mt-4 text-[clamp(16px,2vw,19px)] leading-relaxed text-placeholder">
                {article.excerpt}
              </p>

              {/* Author + metadata */}
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-border py-4">
                <div className="flex items-center gap-3">
                  {author &&
                    (author.avatarUrl ? (
                      <span className="relative inline-flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#f6f8f7]">
                        <Image
                          src={author.avatarUrl}
                          alt={author.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                        style={{ background: author.avatarBg }}
                      >
                        {author.initials}
                      </span>
                    ))}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {author ? (
                        <Link
                          href={author.profileUrl}
                          className="text-[14.5px] font-semibold text-text-primary hover:text-header hover:underline"
                        >
                          {author.name}
                        </Link>
                      ) : (
                        <span className="text-[14.5px] font-semibold text-text-primary">Juravia Redaktion</span>
                      )}
                      {author?.verified && <VerifiedLawyerBadge className="h-4 w-4 shrink-0" />}
                    </div>
                    {author && <div className="text-[12.5px] text-placeholder">{author.role}</div>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-placeholder lg:ml-auto">
                  <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                  <span aria-hidden="true">·</span>
                  <span>Aktualisiert <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time></span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readingTime} Lesezeit</span>
                </div>
              </div>

              {/* Share methods (server-rendered, no client JS) */}
              <ShareBar url={shareUrl} title={article.title} />

              {/* Cover (safe render-time fallback — never null/empty) */}
              <figure className="mt-8 overflow-hidden rounded-2xl border border-border-light">
                <div className="relative aspect-[16/8] w-full bg-[#f6f8f7]">
                  <Image
                    src={coverSrc(article)}
                    alt={`Symbolbild zum Thema ${catName}: ${article.title}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 720px"
                    className="object-cover"
                  />
                </div>
              </figure>
            </header>

            {/* ── Table of contents (left column) ── */}
            <aside className="mt-9 lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:mt-12 lg:pt-2">
              <ArticleTableOfContents items={toc} />
            </aside>

            {/* ── Body (center column) ── */}
            <div className="mt-9 lg:col-start-2 lg:row-start-2 lg:mt-12">
              <ArticleBody html={article.contentHtml} />

              {/* Legal disclaimer */}
              <aside
                role="note"
                aria-label="Rechtlicher Hinweis"
                className="mt-10 rounded-2xl border border-border-light bg-[#f7faf8] p-6"
              >
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-placeholder">
                  Rechtlicher Hinweis
                </p>
                <p className="mt-2 text-sm leading-relaxed text-placeholder">{LEGAL_DISCLAIMER}</p>
              </aside>

              {/* Tags */}
              <div className="mt-8 flex flex-wrap gap-2 border-t border-border-light pt-6">
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={categoryHref}
                    className="rounded-lg border border-border bg-white px-3 py-1.5 text-[12.5px] font-medium text-placeholder transition-colors hover:border-header hover:text-header"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>

              {/* Author card */}
              {author && (
                <section aria-labelledby="rt-author-h" className="mt-10 rounded-2xl border border-border bg-white p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-placeholder">
                    Über die Autorin / den Autor
                  </p>
                  <div className="mt-3 flex items-start gap-4">
                    {author.avatarUrl ? (
                      <span className="relative inline-flex h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[#f6f8f7]">
                        <Image
                          src={author.avatarUrl}
                          alt={author.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-semibold text-white"
                        style={{ background: author.avatarBg }}
                      >
                        {author.initials}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 id="rt-author-h" className="text-[17px] font-bold text-text-primary">{author.name}</h2>
                        {author.verified && <VerifiedLawyerBadge className="h-4 w-4 shrink-0" />}
                      </div>
                      <p className="text-[13px] text-placeholder">{author.firm}</p>
                      <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#2a2d2c]">{author.bio}</p>
                      <Link
                        href={author.profileUrl}
                        className="mt-4 inline-flex h-10 items-center rounded-xl bg-header px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-primar"
                      >
                        Profil ansehen
                      </Link>
                    </div>
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* ── Related ── */}
      {related.length > 0 && (
        <div className={`${CONTAINER} mt-16 border-t border-border-light pt-12`}>
          <RelatedArticles
            id="rt-related-h"
            heading="Weiterführende Beiträge"
            articles={related}
            viewAll={{ href: categoryHref, label: `Mehr in ${catName}` }}
          />
        </div>
      )}

      {/* ── More from this lawyer ── */}
      {moreFromAuthor.length > 0 && author && (
        <div className={`${CONTAINER} mt-16 border-t border-border-light pt-12`}>
          <RelatedArticles
            id="rt-more-h"
            heading={`Mehr von ${author.name}`}
            articles={moreFromAuthor}
            viewAll={{ href: author.profileUrl, label: "Profil ansehen" }}
          />
        </div>
      )}

      {/* ── CTA ── */}
      <div className={`${CONTAINER} mt-16 pb-16`}>
        <LegalUpdatesCTA />
      </div>
    </main>
  );
}
