// lib/services/lawyers/filters.ts
// ✅ PRODUCTION READY - 3 minute cache (Django/Redis) - FIX: URL Array Format

import qs from "query-string";
import { getApiBase, jsonFetch, PUB_PREFIX } from "./utilis";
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
};

/** Build URL with filters (including languages and experience) */
export function buildFilteredLawyersUrl(params: FilterParams) {
  const base = getApiBase();
  const url = `${base}${PUB_PREFIX}/lawyers`;

  const q: Record<string, any> = {
    city: params.city?.trim() || undefined,
    region: params.region?.trim() || undefined,
    category_id: params.subcategory_id ? undefined : params.category_id,
    subcategory_id: params.subcategory_id,
    sort: params.sort || undefined,
    page: params.page && params.page > 1 ? params.page : undefined,
    page_size: params.page_size && params.page_size !== 20 ? params.page_size : undefined,
    experience: params.experience || undefined,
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
export async function getFilteredLawyersRSC(
  params: FilterParams,
  options?: { revalidate?: number }
) {
  const url = buildFilteredLawyersUrl(params);

  // Next NU cache-uiește: Rely pe cache-ul din Django
  return jsonFetch<Paginated<PublicLawyerCard>>(url, {
    cache: "no-store",
  });
}