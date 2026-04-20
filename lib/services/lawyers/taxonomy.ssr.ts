import { getApiBase, jsonFetch, PUB_PREFIX } from './utilis';
import type { PublicTaxonomyResponse } from "./types";

/** SSR/RSC – fetch taxonomy cu cache mare (default 24h) */
export async function getPublicTaxonomyRSC(options?: { revalidate?: number }) {
  const base = getApiBase();
  const url = `${base}${PUB_PREFIX}/taxonomy`;
  const revalidate = options?.revalidate ?? 86400; // 24h
  return jsonFetch<PublicTaxonomyResponse>(url, {
    next: { revalidate, tags: ["public-taxonomy"] },
  });
}
