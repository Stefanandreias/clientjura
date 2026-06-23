// lib/services/lawyers/lawyers.ssr.ts
import qs from "query-string";
import { getApiBase, jsonFetch, PUB_PREFIX } from "./utilis";
import type {
  LawyerSearchParams,
  Paginated,
  PublicLawyerCard,
  PublicLawyerProfile,
} from "./types";

/**
 * Construiește URL-ul pentru /api/public/lawyers cu toți parametrii de filtrare.
 * Backend-ul acceptă:
 * - city
 * - category_id, subcategory_id
 * - category, subcategory (după slug/nume, dacă vei folosi)
 * - sort
 * - page, page_size
 * - experience
 * - languages (repetat: ?languages=Romana&languages=Rusa)
 */
export function buildPublicLawyersUrl(params: LawyerSearchParams) {
  const base = getApiBase();
  const url = `${base}${PUB_PREFIX}/lawyers`;

  const query: Record<string, any> = {};

  if (params.city) query.city = params.city;
  if (params.category_id) query.category_id = params.category_id;
  if (params.subcategory_id) query.subcategory_id = params.subcategory_id;

  if (params.category) query.category = params.category;
  if (params.subcategory) query.subcategory = params.subcategory;

  if (params.sort) query.sort = params.sort;

  if (typeof params.page === "number") query.page = params.page;
  if (typeof params.page_size === "number") query.page_size = params.page_size;

  if (params.experience) query.experience = params.experience;

  if (params.languages && params.languages.length > 0) {
    // Backend-ul folosește params.getlist("languages"), deci merge foarte bine arrayFormat: "repeat"
    query.languages = params.languages;
  }

  if (params.rating && params.rating.length > 0) {
    query.rating = params.rating;
  }

  if (params.ids && params.ids.length > 0) {
    query.ids = params.ids.join(",");
  }

  const queryString = qs.stringify(query, {
    skipNull: true,
    skipEmptyString: true,
  });


  return queryString ? `${url}?${queryString}` : url;
}

/**
 * SSR/RSC – listă publică de avocați cu filtre (pentru pagini de tip listing / rezultate).
 * Cache scurt (5 minute), aliniat cu Cache-Control-ul din backend.
 */
export async function getPublicLawyersRSC(
  params: LawyerSearchParams
): Promise<Paginated<PublicLawyerCard>> {
  const url = buildPublicLawyersUrl(params);

  return jsonFetch<Paginated<PublicLawyerCard>>(url, {
    next: {
      revalidate: 180,            // 3 minute (TTL standard carusel homepage)
      tags: ["public-lawyers"],
    },
  });
}

/**
 * Răspunsul endpoint-ului de carusel „Neue Rechtsanwälte auf Juravia”.
 * `mode` spune frontend-ului ce titlu/subtitlu să afișeze.
 */
export type NewLawyersMode = "new_lawyers" | "discovery";

export type NewLawyersResponse = {
  mode: NewLawyersMode;
  results: PublicLawyerCard[];
};

/**
 * SSR/RSC – carusel homepage cu avocați recent înregistrați.
 * GET /api/public/lawyers/new/
 *
 * NU folosește filtre/paginare. Rotația zilnică e deterministă pe backend
 * (seed = data Europe/Vienna), deci `revalidate` scurt e suficient.
 */
export async function getNewLawyersRSC(): Promise<NewLawyersResponse> {
  const base = getApiBase();
  const url = `${base}${PUB_PREFIX}/lawyers/new/`;

  return jsonFetch<NewLawyersResponse>(url, {
    next: {
      revalidate: 180, // 3 minute (TTL standard carusel homepage)
      tags: ["public-lawyers-new"],
    },
  });
}

export async function getPublicLawyerProfileRSC(
  lawyerId: string
): Promise<PublicLawyerProfile> {
  const base = getApiBase();
  const url = `${base}${PUB_PREFIX}/lawyers/${lawyerId}/`;

  return jsonFetch<PublicLawyerProfile>(url, {
    next: {
      revalidate: 300,                // 5 minute – la fel ca lista
      tags: ["public-lawyer-profile"], // poți rafina ulterior per avocat
    },
  });
  
}

export async function getPublicLawyerProfileBySlugRSC(
  slug: string
): Promise<PublicLawyerProfile> {
  const base = getApiBase();
  const url = `${base}${PUB_PREFIX}/lawyers/slug/${slug}/`;

  return jsonFetch<PublicLawyerProfile>(url, {
    next: {
      revalidate: 300,                 // 5 minute
      tags: ["public-lawyer-profile"], // poți rafina mai târziu per slug
    },
  });
}

