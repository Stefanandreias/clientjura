// app/(site)/rechtstipps/data.ts
//
// Pure, framework-free helpers + type re-exports for the Rechtstipps section.
// All real data now comes from the backend via `./api` (server-only). This file
// holds only deterministic helpers used by the server components (date / cover
// formatting, the legal disclaimer). No mock data, no client logic.

export type {
  UiCategory,
  UiAuthor,
  UiTocItem,
  UiArticleCard,
  UiArticleDetail,
  UiTopAuthor,
} from "./api";

import type { UiArticleCard } from "./api";

export const PLACEHOLDER_IMAGE = "/assets/placeholder.png";

export const LEGAL_DISCLAIMER =
  "Dieser Beitrag ist allgemeine Information zu einem rechtlichen Thema. Er ist keine Rechtsberatung und berücksichtigt nicht Ihren konkreten Einzelfall. Für eine Beratung zu Ihrer Situation wenden Sie sich an eine Rechtsanwältin oder einen Rechtsanwalt.";

/** Validated cover src — never null/empty/undefined to next/image. */
export function coverSrc(article: { coverImage: string | null }): string {
  return article.coverImage && article.coverImage.trim().length > 0
    ? article.coverImage
    : PLACEHOLDER_IMAGE;
}

/**
 * German long date, e.g. "21. Juni 2026". Accepts a plain date ("2026-06-21")
 * or a full ISO datetime (the backend returns datetimes). Returns "" for empty
 * / unparseable input so the UI can omit the metadata cleanly.
 */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const value = iso.includes("T") ? iso : `${iso}T00:00:00Z`;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("de-AT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

/** Plain text extracted from sanitized HTML — used for JSON-LD word counts. */
export function htmlToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Resolve a category display name from a slug using the fetched category list. */
export function categoryNameFrom(
  categories: { slug: string; name: string }[],
  slug: string
): string {
  return categories.find((c) => c.slug === slug)?.name ?? slug;
}

export type { UiArticleCard as ArticleCardData };
