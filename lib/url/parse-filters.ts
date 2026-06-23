// lib/url/parse-filters.ts
// Parse URL segments from catch-all route into filter params.
// Used by /rechtsanwaelte/[[...filters]]/page.tsx
//
// Examples:
//   []                                   → {}
//   ["wien"]                             → { city: "Wien" }
//   ["arbeitsrecht"]                     → { category_id: "uuid-..." }
//   ["wien", "arbeitsrecht"]             → { city: "Wien", category_id: "uuid-..." }
//   ["wien", "arbeitsrecht", "scheidung"]→ { city, category_id, subcategory_id }

import type { PublicTaxonomyResponse } from "@/lib/services/lawyers/types";
import { slugToCity, cityToSlug } from "@/lib/slugs/city";
import { knownCityFromSlug } from "@/lib/slugs/at-cities";

export type ParsedFilterSegments = {
  city?: string;          // Original city name (e.g. "Wien")
  citySlug?: string;      // URL slug (e.g. "wien") — useful for canonical
  category_id?: string;   // UUID
  categorySlug?: string;
  subcategory_id?: string;
  subcategorySlug?: string;
  /**
   * Segments that didn't match anything.
   * If non-empty → URL is invalid → caller should 404.
   */
  unknownSegments: string[];
};

/**
 * Parse path segments into structured filter data.
 *
 * Resolution rules (per segment, first match wins):
 *   1. Match against subcategory slugs in taxonomy
 *   2. Match against category slugs in taxonomy
 *   3. Match against city list (via slugToCity)
 *   4. Otherwise → unknown segment (caller should 404)
 *
 * Constraints:
 *   - Each type (city/category/subcategory) can appear at most ONCE.
 *   - If a subcategory matches, its parent category is auto-resolved.
 *   - If both category AND subcategory are provided, subcategory wins
 *     (matches existing parseParams behavior in page.tsx).
 */
export function parseFilterSegments(
  segments: string[],
  taxonomy: PublicTaxonomyResponse,
  cities: string[]
): ParsedFilterSegments {
  const result: ParsedFilterSegments = {
    unknownSegments: [],
  };

  // Track what we've already matched to prevent duplicates
  // (e.g. /wien/wien/arbeitsrecht should treat second "wien" as unknown)
  let cityMatched = false;
  let categoryMatched = false;
  let subcategoryMatched = false;

  // Pre-build flat subcategory list with parent reference
  type SubWithParent = {
    sub: { id: string; title: string; slug: string | null };
    parent: { id: string; title: string; slug: string | null };
  };
  const allSubs: SubWithParent[] = taxonomy.categories.flatMap((cat) =>
    cat.subcategories.map((sub) => ({ sub, parent: cat }))
  );

  for (const rawSeg of segments) {
    const seg = decodeURIComponent(rawSeg).toLowerCase().trim();
    if (!seg) continue;

    // 1. Try subcategory match first (more specific)
    if (!subcategoryMatched) {
      const subMatch = allSubs.find((x) => x.sub.slug === seg);
      if (subMatch) {
        result.subcategory_id = subMatch.sub.id;
        result.subcategorySlug = subMatch.sub.slug ?? undefined;
        // Auto-resolve parent category
        result.category_id = subMatch.parent.id;
        result.categorySlug = subMatch.parent.slug ?? undefined;
        subcategoryMatched = true;
        categoryMatched = true;
        continue;
      }
    }

    // 2. Try category match
    if (!categoryMatched) {
      const catMatch = taxonomy.categories.find((c) => c.slug === seg);
      if (catMatch) {
        result.category_id = catMatch.id;
        result.categorySlug = catMatch.slug ?? undefined;
        categoryMatched = true;
        continue;
      }
    }

    // 3. Try city match.
    //    Primary source of truth: the dynamic `cities` list (real DB spellings).
    //    Fallback: a static allowlist of well-known Austrian cities, so a stale/
    //    empty cached city list cannot make a valid city slug 404 (see at-cities.ts).
    if (!cityMatched) {
      const cityName = slugToCity(seg, cities) ?? knownCityFromSlug(seg);
      if (cityName) {
        result.city = cityName;
        // Canonicalize the slug from the resolved name (e.g. "vienna" → "wien"),
        // so aliases don't create duplicate-content URLs. For dynamic matches this
        // equals `seg` already, so behaviour is unchanged for the common case.
        result.citySlug = cityToSlug(cityName) || seg;
        cityMatched = true;
        continue;
      }
    }

    // 4. No match → unknown
    result.unknownSegments.push(seg);
  }

  return result;
}

/**
 * Build a clean SEO-friendly path from filter params.
 * Order: city → category → subcategory (matches Booking/Idealo pattern).
 *
 * Examples:
 *   {}                                          → "/rechtsanwaelte"
 *   { citySlug: "wien" }                        → "/rechtsanwaelte/wien"
 *   { citySlug: "wien", categorySlug: "..." }   → "/rechtsanwaelte/wien/arbeitsrecht"
 */
export function buildFilterPath(opts: {
  citySlug?: string;
  /** Bundesland slug → produces /rechtsanwaelte/region/<slug>. Wins over citySlug. */
  regionSlug?: string;
  categorySlug?: string;
  subcategorySlug?: string;
  basePath?: string;
}): string {
  const base = opts.basePath ?? "/rechtsanwaelte";
  const parts: string[] = [base];

  // City and region are mutually exclusive scopes; region uses the reserved prefix.
  if (opts.regionSlug) {
    parts.push("region", opts.regionSlug);
  } else if (opts.citySlug) {
    parts.push(opts.citySlug);
  }

  if (opts.categorySlug) parts.push(opts.categorySlug);
  if (opts.subcategorySlug) parts.push(opts.subcategorySlug);

  return parts.join("/");
}

export type PathnameFilterState = {
  regionSlug?: string;
  city?: string;
  citySlug?: string;
  category_id?: string;
  categorySlug?: string;
  subcategory_id?: string;
  subcategorySlug?: string;
  unknownSegments: string[];
};

/**
 * Region-aware wrapper over `parseFilterSegments`.
 *
 * Detects the reserved `region/<slug>` prefix and parses the remaining segments
 * (category/subcategory) exactly like city pages. Used by client filter
 * components so they never collapse a region scope into a city scope.
 *
 *   ["region","wien"]            → { regionSlug: "wien" }
 *   ["region","wien","erbrecht"] → { regionSlug: "wien", categorySlug: "erbrecht" }
 *   ["wien","erbrecht"]          → { city: "Wien", categorySlug: "erbrecht" }
 */
export function parseFilterSegmentsWithRegion(
  segments: string[],
  taxonomy: PublicTaxonomyResponse,
  cities: string[]
): PathnameFilterState {
  let regionSlug: string | undefined;
  let rest = segments;

  if (segments[0]?.toLowerCase() === "region") {
    const raw = segments[1] ? decodeURIComponent(segments[1]).toLowerCase().trim() : "";
    regionSlug = raw || undefined;
    rest = segments.slice(2);
  }

  const parsed = parseFilterSegments(rest, taxonomy, cities);

  return {
    regionSlug,
    city: regionSlug ? undefined : parsed.city,
    citySlug: regionSlug ? undefined : parsed.citySlug,
    category_id: parsed.category_id,
    categorySlug: parsed.categorySlug,
    subcategory_id: parsed.subcategory_id,
    subcategorySlug: parsed.subcategorySlug,
    unknownSegments: parsed.unknownSegments,
  };
}