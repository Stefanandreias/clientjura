// lib/url/build-list-url.ts
// Centralized URL builder for the lawyers list page.
// Single source of truth — used by homepage search, sidebar, chips, breadcrumbs, etc.
//
// URL structure:
//   PATH    → city, category, subcategory (primary filters, indexed by Google)
//   QUERY   → rating, languages, experience, sort, page (secondary filters)

import type { PublicTaxonomyResponse } from "@/lib/services/lawyers/types";
import { cityToSlug } from "@/lib/slugs/city";
import { buildFilterPath } from "./parse-filters";

export type BuildListUrlInput = {
  /** City name as stored in DB (e.g. "Wien", "Sankt Pölten") */
  city?: string;
  /** Bundesland slug (registry) → /rechtsanwaelte/region/<slug>. Wins over city. */
  regionSlug?: string;
  /** Category — pass either ID or slug, function resolves to slug */
  categoryId?: string;
  categorySlug?: string;
  /** Subcategory — pass either ID or slug */
  subcategoryId?: string;
  subcategorySlug?: string;
  /** Secondary filters (stay in query string) */
  rating?: string[] | number[];
  languages?: string[];
  experience?: string;
  /** Online-consultation price bounds, mirrored as `online_price_*` in the URL. */
  onlinePriceMin?: number | string;
  onlinePriceMax?: number | string;
  sort?: "relevance" | "price_from" | "-price_from";
  page?: number;
  /** Taxonomy needed to resolve IDs → slugs */
  taxonomy?: Pick<PublicTaxonomyResponse, "categories">;
};

/** Return only supported sort values when preserving an existing list URL. */
export function parseListSort(value: string | null): BuildListUrlInput["sort"] | undefined {
  return value === "relevance" || value === "price_from" || value === "-price_from"
    ? value
    : undefined;
}

/**
 * Build a complete URL for the lawyers list page.
 *
 * Examples:
 *   buildListUrl({ city: "Wien" })
 *     → "/rechtsanwaelte/wien"
 *
 *   buildListUrl({ city: "Wien", categorySlug: "arbeitsrecht" })
 *     → "/rechtsanwaelte/wien/arbeitsrecht"
 *
 *   buildListUrl({
 *     city: "Wien",
 *     categorySlug: "arbeitsrecht",
 *     rating: [4, 5],
 *     sort: "price_from"
 *   })
 *     → "/rechtsanwaelte/wien/arbeitsrecht?rating=4&rating=5&sort=price_from"
 */
export function buildListUrl(input: BuildListUrlInput): string {
  // 1. Resolve category slug from ID if needed
  let categorySlug = input.categorySlug;
  let subcategorySlug = input.subcategorySlug;

  if (input.taxonomy?.categories) {
    if (input.subcategoryId && !subcategorySlug) {
      for (const cat of input.taxonomy.categories) {
        const sub = cat.subcategories.find((s) => s.id === input.subcategoryId);
        if (sub) {
          subcategorySlug = sub.slug ?? undefined;
          // Auto-resolve parent category slug if not provided
          if (!categorySlug) categorySlug = cat.slug ?? undefined;
          break;
        }
      }
    } else if (input.categoryId && !categorySlug) {
      const cat = input.taxonomy.categories.find((c) => c.id === input.categoryId);
      if (cat) categorySlug = cat.slug ?? undefined;
    }
  }

  // 2. Build path segments. Region wins over city (mutually exclusive scopes).
  const citySlug = !input.regionSlug && input.city ? cityToSlug(input.city) : undefined;

  const path = buildFilterPath({
    citySlug,
    regionSlug: input.regionSlug,
    categorySlug,
    subcategorySlug,
  });

  // 3. Build query string for secondary filters
  const query = new URLSearchParams();

  if (input.rating && input.rating.length > 0) {
    input.rating.forEach((r) => query.append("rating", String(r)));
  }

  if (input.languages && input.languages.length > 0) {
    query.set("languages", input.languages.join(","));
  }

  if (input.experience) {
    query.set("experience", input.experience);
  }

  if (input.onlinePriceMin !== undefined && input.onlinePriceMin !== "") {
    query.set("online_price_min", String(input.onlinePriceMin));
  }

  if (input.onlinePriceMax !== undefined && input.onlinePriceMax !== "") {
    query.set("online_price_max", String(input.onlinePriceMax));
  }

  if (input.sort && input.sort !== "relevance") {
    query.set("sort", input.sort);
  }

  if (input.page && input.page > 1) {
    query.set("page", String(input.page));
  }

  // 4. Combine
  const queryStr = query.toString();
  return queryStr ? `${path}?${queryStr}` : path;
}

/**
 * Convenience: Build URL for clearing a specific filter.
 * Pass current filters + key to clear, get new URL.
 *
 * Example:
 *   clearFilter({ city: "Wien", categorySlug: "arbeitsrecht" }, "category")
 *     → "/rechtsanwaelte/wien"
 */
export function clearFilter(
  current: BuildListUrlInput,
  filterKey:
    | "city"
    | "category"
    | "subcategory"
    | "rating"
    | "languages"
    | "experience"
    | "online_price"
    | "sort"
): string {
  const next: BuildListUrlInput = { ...current };

  switch (filterKey) {
    case "city":
      next.city = undefined;
      break;
    case "category":
      next.categoryId = undefined;
      next.categorySlug = undefined;
      // Also clear subcategory (orphan otherwise)
      next.subcategoryId = undefined;
      next.subcategorySlug = undefined;
      break;
    case "subcategory":
      next.subcategoryId = undefined;
      next.subcategorySlug = undefined;
      break;
    case "rating":
      next.rating = undefined;
      break;
    case "languages":
      next.languages = undefined;
      break;
    case "experience":
      next.experience = undefined;
      break;
    case "online_price":
      next.onlinePriceMin = undefined;
      next.onlinePriceMax = undefined;
      break;
    case "sort":
      next.sort = undefined;
      break;
  }

  // Reset page when changing filters
  next.page = undefined;

  return buildListUrl(next);
}
