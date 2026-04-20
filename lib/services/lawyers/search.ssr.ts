import { getApiBase, jsonFetch, PUB_PREFIX } from "./utilis";
import { getPublicTaxonomyRSC } from "./taxonomy.ssr";
import type { Paginated, PublicLawyerCard, PublicCategory } from "./types";

// Definim exact ce date are nevoie componenta de Search
export type HomeSearchInitData = {
  cities: string[];
  categories: PublicCategory[];
};

/**
 * SSR Data Fetcher optimizat pentru Home Page Search Form
 * Face 2 request-uri în paralel:
 * 1. Taxonomia (Categorii)
 * 2. Lista de Orașe (via endpoint-ul /lawyers?page_size=1)
 */
export async function getHomeSearchDataRSC(): Promise<HomeSearchInitData> {
  const base = getApiBase();

  // A. Pregătim request-ul pentru Orașe
  // Cerem page_size=1 pentru că vrem doar obiectul 'filter_stats' din răspuns, nu lista de avocați.
  const citiesUrl = `${base}${PUB_PREFIX}/lawyers?page_size=1`;
  const citiesPromise = jsonFetch<Paginated<PublicLawyerCard>>(citiesUrl, {
    next: { revalidate: 3600, tags: ["lawyer-filters"] }, // Cache 1 oră
  });

  // B. Pregătim request-ul pentru Categorii (refolosim funcția existentă)
  const taxonomyPromise = getPublicTaxonomyRSC({ revalidate: 3600 });

  // C. Executăm request-urile SIMULTAN (Parallel Data Fetching)
  const [citiesResp, taxonomyResp] = await Promise.all([
    citiesPromise,
    taxonomyPromise
  ]);

  return {
    cities: citiesResp.filter_stats?.cities || [], // Extragem orașele
    categories: taxonomyResp.categories,           // Extragem categoriile
  };
}