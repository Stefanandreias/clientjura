// app/(site)/rechtstipps/seo.ts
// SEO constants, the shared layout container, and JSON-LD builders. Canonicals
// are relative; metadataBase (set per page) resolves them to absolute URLs.

import type { UiArticleCard, UiArticleDetail } from "./data";
import { htmlToText } from "./data";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://juravia.at";
export const SECTION_PATH = "/rechtstipps";
export const SECTION_LABEL = "Rechtstipps";
export const SECTION_TAGLINE = "Rechtstipps von Anwälten in Österreich";
export const ORG_NAME = "Juravia";

/** Single, consistent container used across every section of both pages. */
export const CONTAINER = "mx-auto w-full max-w-[1110px] px-6";

const abs = (path: string): string => `${SITE_URL}${path}`;

export function buildBlogJsonLd(articles: UiArticleCard[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${abs(SECTION_PATH)}#blog`,
    name: `${SECTION_LABEL} – ${ORG_NAME}`,
    description: SECTION_TAGLINE,
    url: abs(SECTION_PATH),
    inLanguage: "de-AT",
    publisher: { "@type": "Organization", name: ORG_NAME, url: SITE_URL },
    blogPost: articles.map((a) => ({
      "@type": "BlogPosting",
      "@id": `${abs(`${SECTION_PATH}/${a.slug}`)}#article`,
      headline: a.title,
      url: abs(`${SECTION_PATH}/${a.slug}`),
      datePublished: a.publishedAt,
      dateModified: a.updatedAt,
    })),
  };
}

export function buildArticleJsonLd(
  article: UiArticleDetail,
  authorName: string,
  categoryName: string,
  authorUrl?: string
) {
  const words = htmlToText(article.contentHtml).split(/\s+/).filter(Boolean).length;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${abs(`${SECTION_PATH}/${article.slug}`)}#article`,
    headline: article.title,
    description: article.excerpt,
    image: article.coverImage ? [article.coverImage] : undefined,
    articleSection: categoryName,
    inLanguage: "de-AT",
    datePublished: article.publishedAt || undefined,
    dateModified: article.updatedAt || article.publishedAt || undefined,
    wordCount: words || undefined,
    keywords: article.tags.join(", "),
    mainEntityOfPage: { "@type": "WebPage", "@id": abs(`${SECTION_PATH}/${article.slug}`) },
    author: {
      "@type": "Person",
      name: authorName,
      ...(authorUrl ? { url: abs(authorUrl) } : {}),
    },
    publisher: { "@type": "Organization", name: ORG_NAME, url: SITE_URL },
    isAccessibleForFree: true,
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}
