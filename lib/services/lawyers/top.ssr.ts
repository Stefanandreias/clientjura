// lib/services/lawyers/top.ssr.ts
import qs from "query-string";
import { getApiBase } from "./utilis";
import type { PublicLawyerCard } from "./types";
import { serverPublicJsonFetchUrl } from "@/lib/services/public-api/server-fetch";

export type TopLawyerEntry = {
  lawyer_id: string;
  lawyer_business_name: string;
  lawyer_slug: string;
  lawyer_avatar_url: string | null;
  city_label: string | null;
  city_key: string | null;

  review_count: number;
  avg_rating: string; // ex: "3.25"
  bayes_score: string; // ex: "3.25"

  last_review_at: string | null;
  computed_at: string;
  window_days: number;
};

export type TopGlobalResponse = {
  platform_avg_rating: number; // ex: 3.2
  total_reviews: number; // ex: 4
  // Backend-ul hidratează acum ID-urile ranked în carduri publice complete
  // (aceeași formă ca /api/public/lawyers), păstrând ordinea de ranking.
  results: PublicLawyerCard[];
};

export type TopGlobalParams = {
  limit?: number;
  n_min?: number;
  window_days?: number;
};

export type TopCityParams = TopGlobalParams & {
  city: string; // obligatoriu
};

export function buildTopGlobalUrl(params: TopGlobalParams = {}) {
  const base = getApiBase();
  const url = `${base}/api/reviews/top/global/`;

  const query = {
    limit: params.limit ?? 10,
    n_min: params.n_min ?? 3,
    window_days: params.window_days ?? 90,
  };

  const queryString = qs.stringify(query, {
    skipNull: true,
    skipEmptyString: true,
  });

  return queryString ? `${url}?${queryString}` : url;
}

export async function getTopGlobalLawyersRSC(
  params: TopGlobalParams = {}
): Promise<TopGlobalResponse> {
  const url = buildTopGlobalUrl(params);

  return serverPublicJsonFetchUrl<TopGlobalResponse>(url, {
    next: {
      revalidate: 180, // 3 minute (TTL standard carusel homepage)
      tags: ["top-lawyers-global"],
    },
  });
}

export function buildTopCityUrl(params: TopCityParams) {
  const base = getApiBase();
  const url = `${base}/api/reviews/top/city/`;

  const query = {
    city: params.city,
    limit: params.limit ?? 10,
    n_min: params.n_min ?? 3,
    window_days: params.window_days ?? 90,
  };

  const queryString = qs.stringify(query, {
    skipNull: true,
    skipEmptyString: true,
  });

  return queryString ? `${url}?${queryString}` : url;
}

export async function getTopCityLawyersRSC(
  params: TopCityParams
): Promise<PublicLawyerCard[]> {
  const url = buildTopCityUrl(params);

  // Backend-ul hidratează ID-urile ranked în carduri publice complete (aceeași
  // formă ca /api/public/lawyers), păstrând ordinea de ranking.
  return serverPublicJsonFetchUrl<PublicLawyerCard[]>(url, {
    next: {
      revalidate: 180, // 3 minute (TTL standard carusel homepage)
      tags: ["top-lawyers-city"],
    },
  });
}
