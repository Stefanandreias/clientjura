// lib/services/locations/locations.ssr.ts
// Frontend service for the public Location Registry (Phase 2).
// Source of truth for search suggestions (cities + regions) and region routing.
// Independent of /api/public/lawyers filter_stats.

import { getApiBase, jsonFetch, PUB_PREFIX } from "@/lib/services/lawyers/utilis";

const LOCATIONS_PREFIX = `${PUB_PREFIX}/locations`;

export type RegionDTO = {
  id: number;
  name: string;
  slug: string;
  country_code: string;
  iso_code: string;
  is_active: boolean;
};

export type CityDTO = {
  id: number;
  name: string;
  slug: string;
  country_code: string;
  region_name: string;
  region_slug: string;
  latitude: number | null;
  longitude: number | null;
  is_active: boolean;
};

/** Registrul e aproape static → revalidate lung (24h). */
const REGISTRY_REVALIDATE = 86400;

export async function getRegionsRSC(): Promise<RegionDTO[]> {
  const base = getApiBase();
  return jsonFetch<RegionDTO[]>(`${base}${LOCATIONS_PREFIX}/regions/`, {
    next: { revalidate: REGISTRY_REVALIDATE, tags: ["public-locations"] },
  });
}

export async function getCitiesRSC(): Promise<CityDTO[]> {
  const base = getApiBase();
  return jsonFetch<CityDTO[]>(`${base}${LOCATIONS_PREFIX}/cities/`, {
    next: { revalidate: REGISTRY_REVALIDATE, tags: ["public-locations"] },
  });
}

// ── Discovery source for the homepage autocomplete ──────────────────────────
// Only regions/cities that currently have an active public lawyer. Location-level
// data only (name + slug + count) — no street/address/coordinates exposed.

export type SearchOptionRegion = {
  name: string;
  slug: string;
  lawyer_count: number;
};

export type SearchOptionCity = {
  name: string;
  slug: string;
  region_name: string;
  region_slug: string;
  lawyer_count: number;
};

export type LocationSearchOptions = {
  regions: SearchOptionRegion[];
  cities: SearchOptionCity[];
};

/** Depends on active lawyers → shorter revalidate than the static registry. */
const SEARCH_OPTIONS_REVALIDATE = 600;

export async function getLocationSearchOptionsRSC(): Promise<LocationSearchOptions> {
  const base = getApiBase();
  return jsonFetch<LocationSearchOptions>(
    `${base}${LOCATIONS_PREFIX}/search-options/`,
    {
      next: {
        revalidate: SEARCH_OPTIONS_REVALIDATE,
        tags: ["public-location-search-options"],
      },
    }
  );
}

// ── Dynamic region SEO data ─────────────────────────────────────────────────
// Drives the homepage Bundesländer carousel counts + regional page SEO. Always
// returns all 9 Bundesländer; counts/indexability are dynamic. Location-level
// only — no private data exposed.

export type RegionSeo = {
  name: string;
  slug: string;
  lawyer_count: number;
  is_active: boolean;
  is_indexable: boolean;
  sitemap_include: boolean;
  canonical_path: string;
  meta_title: string;
  meta_description: string;
  robots: string;
  lastmod: string | null;
};

/** Depends on public lawyer counts → short revalidate, aligned with the backend cache. */
const REGIONS_SEO_REVALIDATE = 600;

export async function getRegionsSeoRSC(): Promise<RegionSeo[]> {
  const base = getApiBase();
  return jsonFetch<RegionSeo[]>(`${base}${LOCATIONS_PREFIX}/regions-seo/`, {
    next: {
      revalidate: REGIONS_SEO_REVALIDATE,
      tags: ["public-regions-seo"],
    },
  });
}
