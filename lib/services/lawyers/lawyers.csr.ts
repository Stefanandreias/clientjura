"use client";

import useSWR from "swr";
import { buildPublicLawyersPath } from "./lawyers.ssr";
import type { LawyerSearchParams, Paginated, PublicLawyerCard } from "./types";
import { jsonFetch, PUB_PREFIX } from './utilis';
import { toSitePublicApiUrl } from "@/lib/services/public-api/site-url";

/** CSR – pentru interacțiuni dinamice (sort/paginare fără reload) */
export function usePublicLawyers(params: LawyerSearchParams) {
  const url = toSitePublicApiUrl(buildPublicLawyersPath(params));
  const { data, error, isLoading } = useSWR<Paginated<PublicLawyerCard>>(
    url,
    (k: string) => jsonFetch<Paginated<PublicLawyerCard>>(k, { cache: "no-store" }),
    { revalidateOnFocus: false }
  );
  return { data, error, isLoading };
}

// ============================================
// TRACKING FUNCTIONS (Client Side Only)
// ============================================

/**
 * Trimite semnal către backend că profilul a fost vizualizat.
 * Folosește credentials: "include" pentru a verifica sesiunea (vizitator unic).
 */
export async function trackLawyerView(lawyerId: string): Promise<{ status: string }> {
  const url = toSitePublicApiUrl(`${PUB_PREFIX}/lawyers/${lawyerId}/track-view/`);

  // Nu returnăm direct jsonFetch pentru a putea prinde erorile silențios dacă e cazul
  // dar jsonFetch aruncă eroare pe non-200, deci UI-ul va trebui să facă catch.
  return jsonFetch<{ status: string }>(url, {
    method: "POST",
    credentials: "include", // CRITIC: Trimite cookie-ul de sesiune
  });
}

/**
 * Trimite semnal către backend că s-a dat click pe telefon.
 */
export async function trackLawyerPhoneClick(lawyerId: string): Promise<{ status: string }> {
  const url = toSitePublicApiUrl(`${PUB_PREFIX}/lawyers/${lawyerId}/track-phone/`);

  return jsonFetch<{ status: string }>(url, {
    method: "POST",
    credentials: "include", // CRITIC: Trimite cookie-ul de sesiune
  });
}
