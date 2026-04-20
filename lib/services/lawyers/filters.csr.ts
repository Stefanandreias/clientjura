// lib/services/lawyers/filters.csr.ts
// ✅ NEW FILE - Client-side filter hooks

"use client";

import useSWR from "swr";
import { buildFilteredLawyersUrl } from "./filters";
import type { FilterParams } from "./filters";
import type { Paginated, PublicLawyerCard } from "./types";
import { jsonFetch } from './utilis';

/**
 * CSR Hook - For dynamic filtering without page reload
 * Usage in client components:
 * 
 * const { data, isLoading } = useFilteredLawyers({
 *   languages: ['Română', 'Engleză'],
 *   city: 'București'
 * });
 */
export function useFilteredLawyers(params: FilterParams) {
  const url = buildFilteredLawyersUrl(params);
  
  const { data, error, isLoading, mutate } = useSWR<Paginated<PublicLawyerCard>>(
    url,
    (k: string) => jsonFetch<Paginated<PublicLawyerCard>>(k, { cache: "no-store" }),
    { 
      revalidateOnFocus: false,
      // Keep previous data while fetching new data
      keepPreviousData: true,
    }
  );

  return { 
    data, 
    error, 
    isLoading,
    mutate  // For manual revalidation if needed
  };
}