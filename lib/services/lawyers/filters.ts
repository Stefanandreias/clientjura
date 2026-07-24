// lib/services/lawyers/filters.ts
// ✅ PRODUCTION READY - 3 minute cache (Django/Redis) - FIX: URL Array Format

import qs, { type StringifiableRecord } from "query-string";
import { getApiBase, PUB_PREFIX } from "./utilis";
import { toSitePublicApiUrl } from "@/lib/services/public-api/site-url";
import { serverPublicJsonFetchUrl } from "@/lib/services/public-api/server-fetch";
import type { Paginated, PublicLawyerCard } from "./types";

/** Extended params with filters */
export type FilterParams = {
  city?: string;
  /** Bundesland slug (registry) — pagini /rechtsanwaelte/region/<slug> */
  region?: string;
  category_id?: string;
  subcategory_id?: string;
  sort?: "relevance" | "price_from" | "-price_from";
  page?: number;
  page_size?: number;
  languages?: string[];
  experience?: string; // "1-3", "3-5", "5-10", "10+"
  rating?: string[];
  online_price_min?: number;
  online_price_max?: number;
};

/** Build URL with filters (including languages and experience) */
export function buildFilteredLawyersPath(params: FilterParams) {
  const url = `${PUB_PREFIX}/lawyers`;

  const q: StringifiableRecord = {
    city: params.city?.trim() || undefined,
    region: params.region?.trim() || undefined,
    category_id: params.subcategory_id ? undefined : params.category_id,
    subcategory_id: params.subcategory_id,
    sort: params.sort || undefined,
    page: params.page && params.page > 1 ? params.page : undefined,
    page_size: params.page_size && params.page_size !== 20 ? params.page_size : undefined,
    experience: params.experience || undefined,
    online_price_min:
      typeof params.online_price_min === "number" && params.online_price_min >= 0
        ? params.online_price_min
        : undefined,
    online_price_max:
      typeof params.online_price_max === "number" && params.online_price_max >= 0
        ? params.online_price_max
        : undefined,
  };

  if (params.languages && params.languages.length > 0) {
    q.languages = params.languages;
  }

  // ⭐⭐⭐ FIXUL IMPORTANT
  if (params.rating && params.rating.length > 0) {
    q.rating = params.rating;
  }

  return qs.stringifyUrl(
    { url, query: q },
    {
      skipEmptyString: true,
      skipNull: true,
      arrayFormat: "comma", // rămâne consistent cu languages
    }
  );
}

/** * SSR/RSC - Fetch filtered lawyers
 * Cache: 3 minute - Balanță perfectă între fresh și performance. Cache-ul este în Django/Redis
 */
export function buildFilteredLawyersUrl(params: FilterParams) {
  return `${getApiBase()}${buildFilteredLawyersPath(params)}`;
}

export function buildSiteFilteredLawyersUrl(params: FilterParams) {
  return toSitePublicApiUrl(buildFilteredLawyersPath(params));
}

export async function getFilteredLawyersRSC(
  params: FilterParams,
  options?: { revalidate?: number }
) {
  const url = buildFilteredLawyersUrl(params);

  // Next NU cache-uiește: Rely pe cache-ul din Django
  return serverPublicJsonFetchUrl<Paginated<PublicLawyerCard>>(url, {
    cache: "no-store",
  });
}
