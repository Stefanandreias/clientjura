import { PUB_PREFIX } from './utilis';
import type { PublicTaxonomyResponse } from "./types";
import { serverPublicJsonFetch } from "@/lib/services/public-api/server-fetch";

/** SSR/RSC – fetch taxonomy cu cache mare (default 24h) */
export async function getPublicTaxonomyRSC(options?: { revalidate?: number }) {
  const revalidate = options?.revalidate ?? 86400; // 24h
  return serverPublicJsonFetch<PublicTaxonomyResponse>(`${PUB_PREFIX}/taxonomy`, {
    next: { revalidate, tags: ["public-taxonomy"] },
  });
}
