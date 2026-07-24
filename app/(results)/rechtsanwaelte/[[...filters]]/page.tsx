// app/(results)/rechtsanwaelte/[[...filters]]/page.tsx
// ✅ Catch-all route with SEO-friendly path-based filters
// Supported URLs:
//   /rechtsanwaelte
//   /rechtsanwaelte/wien
//   /rechtsanwaelte/arbeitsrecht
//   /rechtsanwaelte/wien/arbeitsrecht
//   /rechtsanwaelte/wien/arbeitsrecht/scheidung
//
// Secondary filters stay as query string (NOT indexed as separate pages):
//   ?rating=4,5  ?languages=...  ?experience=5-10  ?sort=price_from  ?page=2

import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { unstable_cache } from "next/cache";

import {
  getFilteredLawyersRSC,
  getPublicTaxonomyRSC,
  getTopCityLawyersRSC,
  type FilterParams,
} from "@/lib/services/lawyers";
import type { PublicTaxonomyResponse, PublicLawyerCard, LawyerCardUI } from "@/lib/services/lawyers/types";

import Header from "@/components/global/Header";
import Footer from "@/components/global/Footer";
import { LawyerCard } from "@/app/(site)/rechtsanwaelte/components/LawyerCard";
import { LawyerListSkeleton } from "@/app/(site)/rechtsanwaelte/components/LawyerCardsSkeleton";
import { FilterSidebar } from "@/app/(site)/rechtsanwaelte/components/FilterSideBar";
import { TopBar } from "@/app/(site)/rechtsanwaelte/components/TopBar";
import { Breadcrumbs } from "@/app/(site)/rechtsanwaelte/components/Breadcrumbs";
import { buildBreadcrumbs } from "@/lib/breadcrumbs/builder";
import { MobileFilterBar } from "@/app/(site)/rechtsanwaelte/components/MobileFilterBar";
import { ActiveFiltersChips } from "@/app/(site)/rechtsanwaelte/components/ActiveFiltersChips";
import { LawyerListingClient } from "@/app/(site)/rechtsanwaelte/components/LawyerListingClient";
import TopCityLawyersCarousel from "@/components/home/TopCityLawyersCarousel";
import { processLawyersForCarousel } from "@/lib/services/lawyers/utilis";

import { parseFilterSegments, buildFilterPath } from "@/lib/url/parse-filters";
import { getRegionsRSC, getCitiesRSC } from "@/lib/services/locations/locations.ssr";

// =============================================================================
// CACHED DATA FETCHERS
// =============================================================================

const getCachedTaxonomy = unstable_cache(
  async () => getPublicTaxonomyRSC(),
  ["taxonomy"],
  { revalidate: 3600, tags: ["taxonomy"] }
);

const getCachedFilteredLawyers = unstable_cache(
  async (params: FilterParams) => getFilteredLawyersRSC(params),
  ["filtered-lawyers"],
  { revalidate: 30, tags: ["filtered-lawyers"] }
);

const getCachedTopCityLawyers = unstable_cache(
  async (city: string, limit: number, n_min: number, window_days: number) =>
    getTopCityLawyersRSC({ city, limit, n_min, window_days }),
  ["top-city-lawyers"],
  { revalidate: 180, tags: ["top-city-lawyers"] } // TTL standard carusel homepage
);

/**
 * Cached cities list — used to resolve city slugs in URL segments.
 * Fetches a minimal lawyers query just to get filter_stats.cities.
 */
const getCachedCities = unstable_cache(
  async (): Promise<string[]> => {
    const data = await getFilteredLawyersRSC({ page_size: 1 });
    return data.filter_stats?.cities || [];
  },
  ["public-cities"],
  { revalidate: 3600, tags: ["public-cities"] }
);

/**
 * Location Registry (Phase 2) — sursa canonică pentru regiuni + orașe.
 * Orașele din registru sunt UNITE cu cele din filter_stats la validarea rutei,
 * astfel încât: (a) orașele canonice rezolvă mereu (chiar cu 0 avocați →
 * pagină validă, fără 404), (b) orașele cu avocați dar încă neînregistrate
 * continuă să funcționeze. Regiunile sunt folosite pentru /rechtsanwaelte/region/<slug>.
 */
const getCachedRegistryLocations = unstable_cache(
  async (): Promise<{
    regions: { slug: string; name: string }[];
    cityNames: string[];
  }> => {
    try {
      const [regions, cities] = await Promise.all([
        getRegionsRSC(),
        getCitiesRSC(),
      ]);
      return {
        regions: regions.map((r) => ({ slug: r.slug, name: r.name })),
        cityNames: cities.map((c) => c.name),
      };
    } catch {
      // Registry indisponibil → nu rupem rutele existente bazate pe filter_stats.
      return { regions: [], cityNames: [] };
    }
  },
  ["registry-locations"],
  { revalidate: 86400, tags: ["public-locations"] }
);

// =============================================================================
// TYPES
// =============================================================================

type RouteParams = Promise<{ filters?: string[] }>;
type RouteSearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = {
  params: RouteParams;
  searchParams: RouteSearchParams;
};

// =============================================================================
// URL PARSING — combines path segments + query string into FilterParams
// =============================================================================

/**
 * Parse path segments + query string into structured FilterParams.
 * Path segments handle: city, category, subcategory (primary filters → indexed by Google)
 * Query string handles: rating, languages, experience, online price, sort, page (secondary filters)
 */
function parseOnlinePriceParam(value: string | string[] | undefined): number | undefined {
  if (typeof value !== "string" || value.trim() === "") return undefined;

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

async function parseUrlToFilterParams(
  segments: string[],
  searchParams: Record<string, string | string[] | undefined>,
  taxonomy: PublicTaxonomyResponse,
  cities: string[],
  regions: { slug: string; name: string }[] = []
): Promise<{
  params: FilterParams;
  citySlug?: string;
  categorySlug?: string;
  subcategorySlug?: string;
  regionSlug?: string;
  regionName?: string;
  hasInvalidSegments: boolean;
}> {
  // 1. Parse SECONDARY filters (query string) — shared by city & region pages.
  const sortRaw = typeof searchParams.sort === "string" ? searchParams.sort : undefined;
  const pageRaw = typeof searchParams.page === "string" ? searchParams.page : undefined;
  const experienceRaw =
    typeof searchParams.experience === "string" ? searchParams.experience : undefined;
  let onlinePriceMin = parseOnlinePriceParam(searchParams.online_price_min);
  let onlinePriceMax = parseOnlinePriceParam(searchParams.online_price_max);

  // Do not send an invalid range to the API when someone manually edits the URL.
  if (
    onlinePriceMin !== undefined &&
    onlinePriceMax !== undefined &&
    onlinePriceMin > onlinePriceMax
  ) {
    onlinePriceMin = undefined;
    onlinePriceMax = undefined;
  }

  // Languages (array or comma-separated)
  const languagesRaw = searchParams.languages;
  let languages: string[] | undefined;
  if (Array.isArray(languagesRaw)) {
    languages = languagesRaw.filter((l): l is string => typeof l === "string");
  } else if (typeof languagesRaw === "string") {
    languages = languagesRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  // Rating (array or comma-separated or single)
  const ratingRaw = searchParams.rating;
  let rating: string[] | undefined;
  if (Array.isArray(ratingRaw)) {
    rating = ratingRaw.filter((r): r is string => typeof r === "string");
  } else if (typeof ratingRaw === "string") {
    rating = ratingRaw.includes(",")
      ? ratingRaw.split(",").map((s) => s.trim()).filter(Boolean)
      : [ratingRaw];
  }

  const sort =
    sortRaw === "price_from" || sortRaw === "-price_from"
      ? (sortRaw as FilterParams["sort"])
      : undefined;

  const pageNum = Number(pageRaw ?? 1);
  const page = Number.isFinite(pageNum) && pageNum > 1 ? pageNum : 1;

  const secondary = {
    sort,
    page,
    page_size: LIST_PAGE_SIZE,
    languages: languages && languages.length > 0 ? languages : undefined,
    experience: experienceRaw,
    rating: rating && rating.length > 0 ? rating : undefined,
    online_price_min: onlinePriceMin,
    online_price_max: onlinePriceMax,
  };

  // 2. Reserved region prefix:
  //    /rechtsanwaelte/region/<regionSlug>[/<categorySlug>[/<subcategorySlug>]]
  if (segments[0]?.toLowerCase() === "region") {
    const rawSlug = segments[1] ? decodeURIComponent(segments[1]).toLowerCase().trim() : "";
    const match = regions.find((r) => r.slug === rawSlug);

    if (!rawSlug || !match) {
      return { params: { ...secondary }, hasInvalidSegments: true };
    }

    // Category/subcategory parse exactly like city pages, but on the segments
    // AFTER region/<slug>. A city segment or anything unknown here → 404.
    const rest = segments.slice(2);
    const restResult = parseFilterSegments(rest, taxonomy, cities);
    const restInvalid =
      restResult.unknownSegments.length > 0 || Boolean(restResult.city);

    const params: FilterParams = {
      region: match.slug,
      subcategory_id: restResult.subcategory_id,
      category_id: restResult.subcategory_id ? undefined : restResult.category_id,
      ...secondary,
    };

    return {
      params,
      regionSlug: match.slug,
      regionName: match.name,
      categorySlug: restResult.categorySlug,
      subcategorySlug: restResult.subcategorySlug,
      hasInvalidSegments: restInvalid,
    };
  }

  // 3. City / category / subcategory pages (unchanged behavior).
  const segmentResult = parseFilterSegments(segments, taxonomy, cities);

  const params: FilterParams = {
    city: segmentResult.city,
    subcategory_id: segmentResult.subcategory_id,
    category_id: segmentResult.subcategory_id ? undefined : segmentResult.category_id,
    ...secondary,
  };

  return {
    params,
    citySlug: segmentResult.citySlug,
    categorySlug: segmentResult.categorySlug,
    subcategorySlug: segmentResult.subcategorySlug,
    hasInvalidSegments: segmentResult.unknownSegments.length > 0,
  };
}

// =============================================================================
// URL BUILDERS — for canonical, pagination, etc.
// =============================================================================

/**
 * Build canonical URL path for current filter state.
 * Returns clean path without secondary query filters.
 * Example: /rechtsanwaelte/wien/arbeitsrecht
 */
function buildCanonicalPath(opts: {
  citySlug?: string;
  categorySlug?: string;
  subcategorySlug?: string;
}): string {
  return buildFilterPath(opts);
}

/**
 * Build full URL preserving secondary filters (for pagination, sort changes).
 * Path = primary filters (city/category/subcategory)
 * Query = secondary filters (rating, languages, experience, sort, page)
 */
function buildFullUrl(opts: {
  citySlug?: string;
  categorySlug?: string;
  subcategorySlug?: string;
  query: URLSearchParams;
}): string {
  const path = buildFilterPath({
    citySlug: opts.citySlug,
    categorySlug: opts.categorySlug,
    subcategorySlug: opts.subcategorySlug,
  });
  const queryStr = opts.query.toString();
  return queryStr ? `${path}?${queryStr}` : path;
}

/**
 * Helper: change/remove a specific query param while preserving the rest.
 */
function withParam(
  basePath: string,
  query: URLSearchParams,
  key: string,
  val?: string
): string {
  const next = new URLSearchParams(query);
  if (val == null || val === "") next.delete(key);
  else next.set(key, val);
  const queryStr = next.toString();
  return queryStr ? `${basePath}?${queryStr}` : basePath;
}

/**
 * Build the secondary-filters query string from current params.
 * Used as base for pagination links.
 */
function buildSecondaryQuery(params: FilterParams): URLSearchParams {
  const q = new URLSearchParams();

  if (params.sort) q.set("sort", params.sort);

  if (params.languages && params.languages.length > 0) {
    q.set("languages", params.languages.join(","));
  }

  if (params.experience) q.set("experience", params.experience);

  if (params.rating && params.rating.length > 0) {
    params.rating.forEach((r) => q.append("rating", r));
  }

  if (params.online_price_min !== undefined) {
    q.set("online_price_min", String(params.online_price_min));
  }

  if (params.online_price_max !== undefined) {
    q.set("online_price_max", String(params.online_price_max));
  }

  return q;
}

// =============================================================================
// PAGE TITLE & DESCRIPTION BUILDERS
// SEO Strategy 2026: pixel-aware, AI Overview ready, forensic H1=Title
// =============================================================================

const SITE_NAME = "Juravia";
const COUNTRY = "Österreich";

// Trimis explicit către backend, ca paginarea locală să nu depindă
// de default-ul din PublicPageNumberPagination.
const LIST_PAGE_SIZE = 24;

// Pixel limits (Google 2026 displays max ~580-600px in SERP)
// Conservative: stop at 55 chars to be safe across all devices
const TITLE_HARD_LIMIT = 55;
const TITLE_BRAND_SUFFIX = ` | ${SITE_NAME}`; // 10 chars — only added if it fits
const DESC_HARD_LIMIT = 158;

/**
 * Try to fit title with brand suffix; if too long, return without brand.
 * Brand = nice-to-have. Keyword + value prop = must-have.
 */
function fitTitleWithBrand(core: string): string {
  const withBrand = core + TITLE_BRAND_SUFFIX;
  if (withBrand.length <= TITLE_HARD_LIMIT) return withBrand;
  return core; // brand sacrificed; Google adds site name automatically in SERP
}

/**
 * SEO Title — unique per filter combination, pixel-aware.
 *
 * Pattern (2026 Google-approved):
 *   {Primary Keyword + Location} – {Differentiator} [| Brand if fits]
 *
 * Examples:
 *   Root:               "Anwälte in Österreich finden – Geprüft & bewertet | Juravia"
 *   City only:          "Anwälte in Wien – 234 geprüfte Kanzleien | Juravia"
 *   Category only:      "Anwalt Erbrecht – Spezialisten in Österreich | Juravia"
 *   City + Category:    "Anwalt Erbrecht Wien – 89 Top-Bewertet | Juravia"
 *   Subcategory:        "{Sub} Anwalt Wien – Spezialisten | Juravia"
 */
function buildPageTitle(
  params: FilterParams,
  taxonomy: PublicTaxonomyResponse,
  resultCount?: number
): string {
  const cat = taxonomy.categories.find((c) => c.id === params.category_id);
  const subInCat = taxonomy.categories.flatMap((c) =>
    c.subcategories.map((s) => ({ parentTitle: c.title, sub: s }))
  );
  const sub = subInCat.find((x) => x.sub.id === params.subcategory_id);

  const city = params.city;
  const categoryName = cat?.title;
  const subcategoryName = sub?.sub?.title;
  const count = typeof resultCount === "number" && resultCount > 0 ? resultCount : undefined;

  let core: string;

  // Subcategory: most specific filter wins
  if (subcategoryName) {
    core = city
      ? `${subcategoryName} Anwalt ${city} – Spezialisten`
      : `${subcategoryName} – Anwalt finden in ${COUNTRY}`;
  }
  // City + Category combo (highest CTR pattern for local search)
  else if (city && categoryName) {
    // "Anwalt Erbrecht Wien" — keyword stacked, no fillers
    core = count
      ? `Anwalt ${categoryName} ${city} – ${count} Top-Bewertet`
      : `Anwalt ${categoryName} ${city} – Top-Bewertet`;
  }
  // City only
  else if (city) {
    core = count
      ? `Anwälte in ${city} – ${count} geprüfte Kanzleien`
      : `Anwälte in ${city} finden – Geprüft & bewertet`;
  }
  // Category only
  else if (categoryName) {
    core = `Anwalt ${categoryName} – Spezialisten in ${COUNTRY}`;
  }
  // Root (no filters)
  else {
    core = `Anwälte in ${COUNTRY} finden – Geprüft & bewertet`;
  }

  // Hard cap at 55 chars BEFORE brand
  if (core.length > TITLE_HARD_LIMIT) {
    // For long categories, prefer dropping the differentiator entirely
    // over leaving an orphan separator like "Anwalt X –"

    // Try simpler patterns when category is long
    if (city && categoryName) {
      // Drop "Top-Bewertet" — keep just keyword + location
      core = `Anwalt ${categoryName} ${city}`;
    } else if (categoryName && !city) {
      // Drop "in Österreich" — country is implied for AT users
      core = `Anwalt ${categoryName}`;
    } else if (subcategoryName && city) {
      core = `${subcategoryName} Anwalt ${city}`;
    } else if (subcategoryName) {
      core = `${subcategoryName} – Anwalt finden`;
    }

    // Final safety cap if still too long
    if (core.length > TITLE_HARD_LIMIT) {
      const lastSpace = core.slice(0, TITLE_HARD_LIMIT).lastIndexOf(" ");
      core =
        lastSpace > TITLE_HARD_LIMIT - 20
          ? core.slice(0, lastSpace)
          : core.slice(0, TITLE_HARD_LIMIT);
    }
  }

  return fitTitleWithBrand(core);
}

/**
 * SEO Description — intent-driven, sub 158 chars (safe for all SERP layouts).
 *
 * Formula 2026: {Action} + {N} + {qualifier} + {location/category} + {USP signals}
 */
function buildPageDescription(
  params: FilterParams,
  taxonomy: PublicTaxonomyResponse,
  resultCount?: number
): string {
  const cat = taxonomy.categories.find((c) => c.id === params.category_id);
  const subInCat = taxonomy.categories.flatMap((c) =>
    c.subcategories.map((s) => ({ parentTitle: c.title, sub: s }))
  );
  const sub = subInCat.find((x) => x.sub.id === params.subcategory_id);

  const city = params.city;
  const categoryName = cat?.title;
  const subcategoryName = sub?.sub?.title;
  const hasCount = typeof resultCount === "number" && resultCount > 0;
  const countPrefix = hasCount ? `${resultCount} verifizierte` : "Verifizierte";

  let desc: string;

  if (subcategoryName && city) {
    desc = `${countPrefix} Anwälte für ${subcategoryName} in ${city} vergleichen. Profile, Bewertungen & Honorare. ✓ Geprüft ✓ Online-Termin`;
  } else if (subcategoryName) {
    desc = `Spezialisten für ${subcategoryName} in ${COUNTRY}. Profile mit echten Bewertungen vergleichen, direkt online buchen. ✓ Geprüfte Kanzleien`;
  } else if (city && categoryName) {
    desc = `${countPrefix} Anwälte für ${categoryName} in ${city}. Profile, Bewertungen & Honorare vergleichen. ✓ Geprüft ✓ Online-Termin möglich`;
  } else if (city) {
    desc = `${countPrefix} Anwälte in ${city} finden. Profile mit echten Bewertungen vergleichen, direkt Termin buchen. ✓ Erstberatung verfügbar`;
  } else if (categoryName) {
    desc = `Spezialisten für ${categoryName} in ${COUNTRY}. Profile, Bewertungen & Honorare vergleichen. ✓ Geprüfte Kanzleien ✓ Online-Beratung`;
  } else {
    desc = `Geprüfte Rechtsanwälte in ${COUNTRY} vergleichen. Filter nach Stadt, Fachgebiet & Sprache. ✓ Echte Bewertungen ✓ Online-Termin buchen`;
  }

  if (desc.length > DESC_HARD_LIMIT) {
    desc = desc.slice(0, DESC_HARD_LIMIT - 3).trim() + "...";
  }

  return desc;
}

/**
 * H1 = Title (forensic consistency for AI Overview citation)
 *
 * 2026 Google AI: if H1 differs from <title>, the AI skips citing the page.
 * Returns the SAME core title without brand suffix (since brand is for SERP only).
 */
function buildPageH1(
  params: FilterParams,
  taxonomy: PublicTaxonomyResponse,
  resultCount?: number
): string {
  const fullTitle = buildPageTitle(params, taxonomy, resultCount);
  // Strip brand suffix if present — H1 doesn't need brand
  return fullTitle.replace(TITLE_BRAND_SUFFIX, "");
}

// =============================================================================
// PAGINATION HELPER
// =============================================================================

const getPageItems = (page: number, totalPages: number): (number | "dots")[] => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, 4, "dots", totalPages];
  if (page >= totalPages - 2)
    return [1, "dots", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, "dots", page - 1, page, page + 1, "dots", totalPages];
};

// =============================================================================
// METADATA
// =============================================================================

/** Resolve a category/subcategory label from taxonomy (subcategory wins). */
function resolveCategoryLabel(
  taxonomy: PublicTaxonomyResponse,
  subcategorySlug?: string,
  categorySlug?: string
): string | undefined {
  const map = buildCategoryMap(taxonomy);
  if (subcategorySlug && map.get(subcategorySlug)) return map.get(subcategorySlug);
  if (categorySlug && map.get(categorySlug)) return map.get(categorySlug);
  return undefined;
}

/**
 * Region (Bundesland) SEO title — final Juravia wording.
 *   active : "Rechtsanwälte in {region} finden | Juravia"
 *   empty  : "Rechtsanwälte in {region} | Juravia"
 *   +cat   : "{Kategorie} – Rechtsanwälte in {region}" (pixel-fit, brand appended)
 * `count === undefined` (transient fetch error) → neutral (empty-style) title.
 */
function buildRegionTitle(regionName: string, count?: number, categoryLabel?: string): string {
  if (categoryLabel) {
    return fitTitleWithBrand(`${categoryLabel} – Rechtsanwälte in ${regionName}`);
  }
  return typeof count === "number" && count > 0
    ? `Rechtsanwälte in ${regionName} finden | Juravia`
    : `Rechtsanwälte in ${regionName} | Juravia`;
}

/**
 * Region SEO meta description — final Juravia wording with correct DE grammar.
 *   1   → "1 geprüften Rechtsanwalt"
 *   >1  → "{count} geprüfte Rechtsanwälte"
 *   0   → "Derzeit sind noch keine … in anderen österreichischen Bundesländern."
 * `count === undefined` (transient fetch error) → neutral active wording (never "0").
 */
function buildRegionDescription(regionName: string, count?: number): string {
  if (count === 0) {
    return `Derzeit sind noch keine Rechtsanwälte in ${regionName} auf Juravia gelistet. Entdecken Sie verfügbare Rechtsanwälte und Kanzleien in anderen österreichischen Bundesländern.`;
  }
  if (typeof count !== "number") {
    return `Finden Sie geprüfte Rechtsanwälte in ${regionName}. Vergleichen Sie Profile, Fachgebiete, Leistungen und Bewertungen auf Juravia.`;
  }
  const subject = count === 1 ? "1 geprüften Rechtsanwalt" : `${count} geprüfte Rechtsanwälte`;
  return `Finden Sie ${subject} in ${regionName}. Vergleichen Sie Profile, Fachgebiete, Leistungen und Bewertungen auf Juravia.`;
}

function buildRegionH1(regionName: string, count?: number, categoryLabel?: string): string {
  const subject = categoryLabel ? `${categoryLabel}-Anwälte` : "Anwälte";
  return typeof count === "number" && count > 0
    ? `${count} ${subject} im Bundesland ${regionName}`
    : `${subject} im Bundesland ${regionName}`;
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const [routeParams, sp, taxonomy, statCities, registry] = await Promise.all([
    params,
    searchParams,
    getCachedTaxonomy(),
    getCachedCities(),
    getCachedRegistryLocations(),
  ]);

  // Registry cities ∪ filter_stats cities → route validation source of truth.
  const cities = Array.from(new Set([...statCities, ...registry.cityNames]));

  const segments = routeParams.filters ?? [];
  const parsed = await parseUrlToFilterParams(segments, sp, taxonomy, cities, registry.regions);

  // If URL has invalid segments, return noindex
  if (parsed.hasInvalidSegments) {
    return {
      title: `Seite nicht gefunden | ${SITE_NAME}`,
      robots: { index: false, follow: false },
    };
  }

  // ✅ Fetch result count for accurate SEO title/description
  // (Same call is cached, so this doesn't double-fetch)
  let resultCount: number | undefined;
  try {
    const data = await getCachedFilteredLawyers(parsed.params);
    resultCount = data.count;
  } catch {
    resultCount = undefined;
  }

  const regionCategoryLabel = parsed.regionName
    ? resolveCategoryLabel(taxonomy, parsed.subcategorySlug, parsed.categorySlug)
    : undefined;
  const title = parsed.regionName
    ? buildRegionTitle(parsed.regionName, resultCount, regionCategoryLabel)
    : buildPageTitle(parsed.params, taxonomy, resultCount);
  const description = parsed.regionName
    ? buildRegionDescription(parsed.regionName, resultCount)
    : buildPageDescription(parsed.params, taxonomy, resultCount);

  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "juravia.at";
  const proto = (h.get("x-forwarded-proto") || "https").split(",")[0].trim();
  const baseUrl = `${proto}://${host}`;

  const canonicalPath = buildFilterPath({
    citySlug: parsed.regionSlug ? undefined : parsed.citySlug,
    regionSlug: parsed.regionSlug,
    categorySlug: parsed.categorySlug,
    subcategorySlug: parsed.subcategorySlug,
  });

  // ✅ Canonical Strategy (Google 2026):
  //   - Pages WITHOUT secondary filters → canonical to self (indexed)
  //   - Pages WITH secondary filters → canonical to base path (consolidate ranking)
  const hasSecondaryFilters = Boolean(
    parsed.params.languages ||
      parsed.params.rating ||
      parsed.params.experience ||
      parsed.params.online_price_min !== undefined ||
      parsed.params.online_price_max !== undefined ||
      parsed.params.sort ||
      (parsed.params.page && parsed.params.page > 1)
  );

  // Region pages with zero public lawyers are noindex,follow (dynamic: they flip
  // to index automatically once an eligible lawyer appears). Same eligibility as
  // the regions-seo endpoint, since `resultCount` comes from the same listing.
  // `undefined` (transient fetch error) must NOT force noindex.
  const isEmptyRegion = Boolean(parsed.regionName) && resultCount === 0;

  // Canonical always points to the clean version (no secondary query params)
  // This consolidates ranking signals for filtered combinations.
  const canonicalUrl = baseUrl + canonicalPath;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    alternates: { canonical: canonicalUrl },
    robots: hasSecondaryFilters || isEmptyRegion
      ? {
          index: false,
          follow: true,
          googleBot: { index: false, follow: true },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "de_AT",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

// =============================================================================
// HELPERS for sections
// =============================================================================

function buildCategoryMap(taxonomy: PublicTaxonomyResponse): Map<string, string> {
  const map = new Map<string, string>();
  taxonomy.categories.forEach((cat) => {
    if (cat.slug) map.set(cat.slug, cat.title);
    cat.subcategories?.forEach((sub) => {
      if (sub.slug) map.set(sub.slug, sub.title);
    });
  });
  return map;
}

/**
 * Resolve segments → FilterParams (used inside each Suspense section).
 * Single source of truth for all sections.
 */
async function resolveFilterContext(
  params: RouteParams,
  searchParams: RouteSearchParams
) {
  const [routeParams, sp, taxonomy, statCities, registry] = await Promise.all([
    params,
    searchParams,
    getCachedTaxonomy(),
    getCachedCities(),
    getCachedRegistryLocations(),
  ]);

  // Registry cities ∪ filter_stats cities → route validation source of truth.
  const cities = Array.from(new Set([...statCities, ...registry.cityNames]));

  const segments = routeParams.filters ?? [];
  const parsed = await parseUrlToFilterParams(segments, sp, taxonomy, cities, registry.regions);

  return {
    taxonomy,
    cities,
    ...parsed,
  };
}

// =============================================================================
// SUSPENSE SECTIONS
// =============================================================================

async function BreadcrumbsSection({ params, searchParams }: PageProps) {
  const ctx = await resolveFilterContext(params, searchParams);

  const cat = ctx.taxonomy.categories.find((c) => c.id === ctx.params.category_id);
  const subInCat = ctx.taxonomy.categories.flatMap((c) =>
    c.subcategories.map((s) => ({ parentTitle: c.title, sub: s }))
  );
  const sub = subInCat.find((x) => x.sub.id === ctx.params.subcategory_id);

  const breadcrumbItems = buildBreadcrumbs({
    city: ctx.params.city,
    categoryId: ctx.params.category_id,
    categoryTitle: cat?.title,
    categorySlug: cat?.slug ?? undefined,
    subcategoryId: ctx.params.subcategory_id,
    subcategoryTitle: sub?.sub?.title,
    subcategorySlug: sub?.sub?.slug ?? undefined,
  });

  return <Breadcrumbs items={breadcrumbItems} />;
}

async function FilterSidebarSection({ params, searchParams }: PageProps) {
  const ctx = await resolveFilterContext(params, searchParams);
  const data = await getCachedFilteredLawyers(ctx.params);

  // ✅ Inject cities into filterStats so sidebar can resolve URL state
  const enrichedFilterStats = data.filter_stats
    ? { ...data.filter_stats, cities: ctx.cities }
    : { languages: [], categories: [], experience: [], cities: ctx.cities };

  return (
    <FilterSidebar
      filterStats={enrichedFilterStats}
      categories={ctx.taxonomy.categories}
    />
  );
}

async function MobileFilterBarSection({ params, searchParams }: PageProps) {
  const ctx = await resolveFilterContext(params, searchParams);
  const data = await getCachedFilteredLawyers(ctx.params);

  // ✅ Inject cities into filterStats for path resolution
  const enrichedFilterStats = data.filter_stats
    ? { ...data.filter_stats, cities: ctx.cities }
    : { languages: [], categories: [], experience: [], cities: ctx.cities };

  return (
    <MobileFilterBar
      filterStats={enrichedFilterStats}
      totalCount={data.count}
      taxonomyCategories={ctx.taxonomy.categories}
    />
  );
}

async function ActiveFiltersChipsSection({ params, searchParams }: PageProps) {
  const ctx = await resolveFilterContext(params, searchParams);
  const categoryMap = buildCategoryMap(ctx.taxonomy);

  return (
    <ActiveFiltersChips
      categoryLabels={categoryMap}
      cities={ctx.cities}
      taxonomyCategories={ctx.taxonomy.categories}
    />
  );
}

async function MainContent({ params, searchParams }: PageProps) {
  const ctx = await resolveFilterContext(params, searchParams);

  // 404 if URL has invalid segments
  if (ctx.hasInvalidSegments) {
    notFound();
  }

  const [data, topCityRaw] = await Promise.all([
    getCachedFilteredLawyers(ctx.params),
    ctx.params.city
      ? getCachedTopCityLawyers(ctx.params.city, 10, 3, 90)
      : Promise.resolve(null),
  ]);

  // Backend-ul returnează acum carduri publice complete (hidratate), păstrând
  // ordinea de ranking. Le mapăm în forma de UI a cardului clasic și filtrăm
  // intrările fără nume/slug ca să nu randăm linkuri rupte (/anwalt/undefined).
  const topCityLawyers: LawyerCardUI[] = topCityRaw
    ? processLawyersForCarousel(topCityRaw).filter((l) => l.id && l.name && l.href)
    : [];

  const shouldShowTopCity = Boolean(ctx.params.city) && topCityLawyers.length > 0;
  // ✅ H1 = Title (forensic consistency for AI Overview citation)
  const regionCategoryLabel = ctx.regionName
    ? resolveCategoryLabel(ctx.taxonomy, ctx.subcategorySlug, ctx.categorySlug)
    : undefined;
  const title = ctx.regionName
    ? buildRegionH1(ctx.regionName, data.count, regionCategoryLabel)
    : buildPageH1(ctx.params, ctx.taxonomy, data.count);
  const resultCount = data.count;

  // ─── Schema.org JSON-LD: CollectionPage + ItemList + WebSite SearchAction ───
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "juravia.at";
  const proto = (h.get("x-forwarded-proto") || "https").split(",")[0].trim();
  const baseUrl = `${proto}://${host}`;

  const canonicalPath = buildFilterPath({
    citySlug: ctx.regionSlug ? undefined : ctx.citySlug,
    regionSlug: ctx.regionSlug,
    categorySlug: ctx.categorySlug,
    subcategorySlug: ctx.subcategorySlug,
  });

  const seoTitle = ctx.regionName
    ? buildRegionTitle(ctx.regionName, resultCount, regionCategoryLabel)
    : buildPageTitle(ctx.params, ctx.taxonomy, resultCount);
  const seoDescription = ctx.regionName
    ? buildRegionDescription(ctx.regionName, resultCount)
    : buildPageDescription(ctx.params, ctx.taxonomy, resultCount);

  // Multiple JSON-LD schemas in @graph (Google-recommended for rich results)
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      // 1. WebSite — enables Sitelinks Search Box in SERP
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: SITE_NAME,
        description: `Geprüfte Rechtsanwälte in ${COUNTRY} finden`,
        inLanguage: "de-AT",
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${baseUrl}/rechtsanwaelte?search={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
        publisher: {
          "@type": "Organization",
          "@id": `${baseUrl}/#organization`,
          name: SITE_NAME,
          url: baseUrl,
        },
      },
      // 2. CollectionPage — describes the listing page itself
      {
        "@type": "CollectionPage",
        "@id": baseUrl + canonicalPath,
        url: baseUrl + canonicalPath,
        name: seoTitle,
        description: seoDescription,
        inLanguage: "de-AT",
        isPartOf: { "@id": `${baseUrl}/#website` },
        about: ctx.params.city
          ? {
              "@type": "City",
              name: ctx.params.city,
              containedInPlace: { "@type": "Country", name: COUNTRY },
            }
          : { "@type": "Country", name: COUNTRY },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: resultCount,
          itemListElement: data.results.map((lawyer: PublicLawyerCard, index: number) => {
            const lawyerSlug = lawyer.slug || lawyer.lawyer_id;
            const lawyerUrl = `${baseUrl}/anwalt/${lawyerSlug}`;
            const ratingValue = lawyer.avg_rating ? Number(lawyer.avg_rating) : null;
            const reviewCount = lawyer.reviews_count || 0;

            return {
              "@type": "ListItem",
              position: index + 1 + ((ctx.params.page ?? 1) - 1) * LIST_PAGE_SIZE,
              item: {
                "@type": "LegalService",
                "@id": lawyerUrl,
                name: lawyer.business_name,
                url: lawyerUrl,
                image: lawyer.avatar_url || undefined,
                address: lawyer.address
                  ? {
                      "@type": "PostalAddress",
                      streetAddress: lawyer.address,
                      addressCountry: "AT",
                    }
                  : undefined,
                areaServed: ctx.params.city
                  ? { "@type": "City", name: ctx.params.city }
                  : { "@type": "Country", name: COUNTRY },
                priceRange: lawyer.price_from ? `ab ${lawyer.price_from} EUR` : undefined,
                ...(ratingValue && reviewCount > 0
                  ? {
                      aggregateRating: {
                        "@type": "AggregateRating",
                        ratingValue: ratingValue.toFixed(1),
                        reviewCount,
                        bestRating: "5",
                        worstRating: "1",
                      },
                    }
                  : {}),
              },
            };
          }),
        },
      },
    ],
  };

  // ─── Pagination ───
  const basePath = canonicalPath;
  const secondaryQuery = buildSecondaryQuery(ctx.params);

  const page = ctx.params.page ?? 1;
  const pageSize = LIST_PAGE_SIZE;
  const total = data.count;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  const prevHref = hasPrev
    ? withParam(basePath, secondaryQuery, "page", String(page - 1))
    : null;
  const nextHref = hasNext
    ? withParam(basePath, secondaryQuery, "page", String(page + 1))
    : null;

  const pageHref = (pageNum: number) =>
    withParam(basePath, secondaryQuery, "page", String(pageNum));
  const pageItems = getPageItems(page, totalPages);

  return (
    <>
      {/* ✅ Schema.org structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />

      <TopBar
        title={title}
        resultCount={resultCount}
        currentSort={ctx.params.sort}
        city={ctx.params.city}
        categories={ctx.taxonomy.categories}
        cities={ctx.cities}
      />

      {shouldShowTopCity ? (
        <TopCityLawyersCarousel
          cityLabel={ctx.params.city!}
          lawyers={topCityLawyers}
        />
      ) : null}

      {/* Cards */}
      <ul className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {data.results.map((lawyer: PublicLawyerCard, index: number) => (
          <LawyerCard
            key={lawyer.lawyer_id}
            lawyer_id={lawyer.lawyer_id}
            business_name={lawyer.business_name}
            avatar_url={lawyer.avatar_url}
            address={lawyer.address}
            languages={lawyer.languages}
            categories={lawyer.categories}
            subcategories={lawyer.subcategories}
            price_from={lawyer.price_from}
            priority={index < 3}
            years_of_experience={lawyer.years_of_experience}
            kyc_status={lawyer.kyc_status}
            legal_verified={lawyer.legal_verified}
            avg_rating={lawyer.avg_rating}
            reviews_count={lawyer.reviews_count}
            slug={lawyer.slug}
          />
        ))}
      </ul>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12">
          {/* Mobile Pagination */}
          <div className="flex items-center justify-around px-4 lg:hidden">
            {prevHref ? (
              <Link
                href={prevHref}
                aria-label="Vorherige Seite"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
              >
                <span className="text-base leading-none">‹</span>
              </Link>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-300"
              >
                <span className="text-base leading-none">‹</span>
              </span>
            )}

            {nextHref ? (
              <Link
                href={nextHref}
                aria-label="Nächste Seite"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-[0_4px_10px_rgba(0,0,0,0.12)]"
              >
                <span className="text-base leading-none">›</span>
              </Link>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-300"
              >
                <span className="text-base leading-none">›</span>
              </span>
            )}
          </div>

          {/* Desktop Pagination */}
          <div className="hidden lg:flex justify-end">
            <nav
              className="inline-flex items-center gap-2 text-sm"
              aria-label="Seitennavigation"
            >
              {prevHref ? (
                <Link
                  href={prevHref}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 hover:bg-neutral-100"
                  aria-label="Vorherige Seite"
                >
                  <span className="text-lg leading-none">‹</span>
                </Link>
              ) : (
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-300 cursor-default"
                  aria-hidden="true"
                >
                  <span className="text-lg leading-none">‹</span>
                </span>
              )}

              {pageItems.map((item, idx) =>
                item === "dots" ? (
                  <span
                    key={`dots-${idx}`}
                    className="inline-flex h-8 w-8 items-center justify-center text-neutral-500"
                    aria-hidden="true"
                  >
                    …
                  </span>
                ) : (
                  <Link
                    key={item}
                    href={pageHref(item)}
                    aria-current={item === page ? "page" : undefined}
                    className={
                      item === page
                        ? "inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-white text-sm font-medium"
                        : "inline-flex h-8 w-8 items-center justify-center rounded-full text-sm text-neutral-700 hover:bg-neutral-100"
                    }
                  >
                    {item}
                  </Link>
                )
              )}

              {nextHref ? (
                <Link
                  href={nextHref}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 hover:bg-neutral-100"
                  aria-label="Nächste Seite"
                >
                  <span className="text-lg leading-none">›</span>
                </Link>
              ) : (
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-300 cursor-default"
                  aria-hidden="true"
                >
                  <span className="text-lg leading-none">›</span>
                </span>
              )}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

// =============================================================================
// SKELETONS
// =============================================================================

function MainContentSkeleton() {
  return (
    <div aria-busy="true">
      <div className="hidden lg:block bg-white mb-4" aria-hidden="true">
        <div className="mb-2 h-6 w-56 rounded-[2px] border border-[#8A8A8A] bg-[#E6E6E6]" />
        <div className="h-10 w-64 rounded-[2px] border border-[#8A8A8A] bg-[#E6E6E6]" />
      </div>
      <LawyerListSkeleton count={24} />
    </div>
  );
}

/**
 * Keeps the desktop grid at its final width while filter data is streamed.
 * It intentionally has no visual loading controls: the real sidebar replaces
 * it once available.
 */
async function TopCityCarouselSection({ city }: { city: string }) {
  const topCityRaw = await getCachedTopCityLawyers(city, 10, 3, 90);
  const lawyers: LawyerCardUI[] = processLawyersForCarousel(topCityRaw).filter(
    (lawyer) => lawyer.id && lawyer.name && lawyer.href
  );

  if (lawyers.length === 0) return null;

  return <TopCityLawyersCarousel cityLabel={city} lawyers={lawyers} />;
}

// =============================================================================
// PAGE COMPONENT
// =============================================================================

export default async function Page({ params, searchParams }: PageProps) {
  const ctx = await resolveFilterContext(params, searchParams);

  if (ctx.hasInvalidSegments) {
    notFound();
  }

  const data = await getCachedFilteredLawyers(ctx.params);
  const category = ctx.taxonomy.categories.find((item) => item.id === ctx.params.category_id);
  const subcategories = ctx.taxonomy.categories.flatMap((item) =>
    item.subcategories.map((subcategory) => ({ parentTitle: item.title, subcategory }))
  );
  const subcategory = subcategories.find((item) => item.subcategory.id === ctx.params.subcategory_id);
  const breadcrumbItems = buildBreadcrumbs({
    city: ctx.params.city,
    categoryId: ctx.params.category_id,
    categoryTitle: category?.title,
    categorySlug: category?.slug ?? undefined,
    subcategoryId: ctx.params.subcategory_id,
    subcategoryTitle: subcategory?.subcategory.title,
    subcategorySlug: subcategory?.subcategory.slug ?? undefined,
  });

  // Keep CollectionPage JSON-LD server-rendered for the direct, indexable URL.
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "juravia.at";
  const proto = (h.get("x-forwarded-proto") || "https").split(",")[0].trim();
  const baseUrl = `${proto}://${host}`;
  const canonicalPath = buildFilterPath({
    citySlug: ctx.regionSlug ? undefined : ctx.citySlug,
    regionSlug: ctx.regionSlug,
    categorySlug: ctx.categorySlug,
    subcategorySlug: ctx.subcategorySlug,
  });
  const regionCategoryLabel = ctx.regionName
    ? resolveCategoryLabel(ctx.taxonomy, ctx.subcategorySlug, ctx.categorySlug)
    : undefined;
  const seoTitle = ctx.regionName
    ? buildRegionTitle(ctx.regionName, data.count, regionCategoryLabel)
    : buildPageTitle(ctx.params, ctx.taxonomy, data.count);
  const seoDescription = ctx.regionName
    ? buildRegionDescription(ctx.regionName, data.count)
    : buildPageDescription(ctx.params, ctx.taxonomy, data.count);
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: SITE_NAME,
        description: `Geprüfte Rechtsanwälte in ${COUNTRY} finden`,
        inLanguage: "de-AT",
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${baseUrl}/rechtsanwaelte?search={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
        publisher: {
          "@type": "Organization",
          "@id": `${baseUrl}/#organization`,
          name: SITE_NAME,
          url: baseUrl,
        },
      },
      {
        "@type": "CollectionPage",
        "@id": baseUrl + canonicalPath,
        url: baseUrl + canonicalPath,
        name: seoTitle,
        description: seoDescription,
        inLanguage: "de-AT",
        isPartOf: { "@id": `${baseUrl}/#website` },
        about: ctx.params.city
          ? {
              "@type": "City",
              name: ctx.params.city,
              containedInPlace: { "@type": "Country", name: COUNTRY },
            }
          : { "@type": "Country", name: COUNTRY },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: data.count,
          itemListElement: data.results.map((lawyer: PublicLawyerCard, index: number) => {
            const lawyerSlug = lawyer.slug || lawyer.lawyer_id;
            const lawyerUrl = `${baseUrl}/anwalt/${lawyerSlug}`;
            const ratingValue = lawyer.avg_rating ? Number(lawyer.avg_rating) : null;
            const reviewCount = lawyer.reviews_count || 0;

            return {
              "@type": "ListItem",
              position: index + 1 + ((ctx.params.page ?? 1) - 1) * LIST_PAGE_SIZE,
              item: {
                "@type": "LegalService",
                "@id": lawyerUrl,
                name: lawyer.business_name,
                url: lawyerUrl,
                image: lawyer.avatar_url || undefined,
                address: lawyer.address
                  ? {
                      "@type": "PostalAddress",
                      streetAddress: lawyer.address,
                      addressCountry: "AT",
                    }
                  : undefined,
                areaServed: ctx.params.city
                  ? { "@type": "City", name: ctx.params.city }
                  : { "@type": "Country", name: COUNTRY },
                priceRange: lawyer.price_from ? `ab ${lawyer.price_from} EUR` : undefined,
                ...(ratingValue && reviewCount > 0
                  ? {
                      aggregateRating: {
                        "@type": "AggregateRating",
                        ratingValue: ratingValue.toFixed(1),
                        reviewCount,
                        bestRating: "5",
                        worstRating: "1",
                      },
                    }
                  : {}),
              },
            };
          }),
        },
      },
    ],
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-white">
        <div className="max-w-277.5 mx-auto">
          <div className="hidden lg:block md:px-2 md:pt-12">
            <Breadcrumbs items={breadcrumbItems} />
          </div>

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
          />

          <LawyerListingClient
            initialData={data}
            initialParams={ctx.params}
            categories={ctx.taxonomy.categories}
            cities={ctx.cities}
            topCityCarousel={
              ctx.params.city ? (
                <Suspense fallback={null}>
                  <TopCityCarouselSection city={ctx.params.city} />
                </Suspense>
              ) : null
            }
          />
        </div>
      </div>
      <Footer />
    </>
  );
}
