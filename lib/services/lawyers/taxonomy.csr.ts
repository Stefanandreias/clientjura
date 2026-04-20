"use client";

import useSWR from "swr";
import { getApiBase, jsonFetch, PUB_PREFIX } from './utilis';
import type { PublicTaxonomyResponse } from "./types";

/** CSR – pentru autocomplete/fallback client-side (opțional) */
export function usePublicTaxonomy(opts?: { refreshInterval?: number }) {
  const base = getApiBase();
  const key = `${base}${PUB_PREFIX}/taxonomy`;
  const { data, error, isLoading } = useSWR<PublicTaxonomyResponse>(
    key,
    (k: string) => jsonFetch<PublicTaxonomyResponse>(k, { cache: "no-store" }),
    { revalidateOnFocus: false, refreshInterval: opts?.refreshInterval }
  );
  return { taxonomy: data, isLoading, error };
}
