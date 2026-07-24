// lib/services/lawyers/filters.csr.ts
// ✅ NEW FILE - Client-side filter hooks

"use client";

import useSWR from "swr";
import type { SWRConfiguration } from "swr";
import { buildSiteFilteredLawyersUrl } from "./filters";
import type { FilterParams } from "./filters";
import type { Paginated, PublicLawyerCard } from "./types";
import { jsonFetch } from './utilis';

type FilteredLawyersHookOptions = {
  /**
   * Server-rendered response for the initial listing URL. Keeping it in SWR's
   * cache prevents a redundant browser request right after hydration.
   */
  initialData?: Paginated<PublicLawyerCard>;
  initialUrl?: string;
};

/**
 * CSR Hook - For dynamic filtering without page reload
 * Usage in client components:
 * 
 * const { data, isLoading } = useFilteredLawyers({
 *   languages: ['Română', 'Engleză'],
 *   city: 'București'
 * });
 */
export function useFilteredLawyers(
  params: FilterParams,
  { initialData, initialUrl }: FilteredLawyersHookOptions = {}
) {
  const url = buildSiteFilteredLawyersUrl(params);

  const config: SWRConfiguration<Paginated<PublicLawyerCard>> = {
    revalidateOnFocus: false,
    // The server has already rendered the initial response. Do not issue the
    // same request again during hydration; new URL keys still fetch normally.
    revalidateOnMount: false,
    // Preserve the previous response for the sidebar while a new filter query
    // is pending. The listing component replaces only the cards with skeletons.
    keepPreviousData: true,
    dedupingInterval: 1_000,
  };

  if (initialData && initialUrl) {
    config.fallback = { [initialUrl]: initialData };
  }

  const { data, error, isLoading, isValidating, mutate } = useSWR<Paginated<PublicLawyerCard>>(
    url,
    (k: string) => jsonFetch<Paginated<PublicLawyerCard>>(k, { cache: "no-store" }),
    config
  );

  return { 
    data, 
    error, 
    isLoading,
    isValidating,
    mutate  // For manual revalidation if needed
  };
}
