// lib/review/top.ts

import { getApiBase, normalizeCity } from "./utils";
import type { LawyerTopEntry } from "./types";
import { serverPublicJsonFetchUrl } from "@/lib/services/public-api/server-fetch";

const PREFIX = "/api/reviews";

// Defaults aliniate cu _int_qp() din views.py
const DEFAULTS = {
  global: { limit: 20, n_min: 3, window_days: 90 },
  city:   { limit: 10, n_min: 3, window_days: 90 },
} as const;

export interface TopParams {
  limit?: number;       // 1..100,  default: 20 (global) / 10 (city)
  n_min?: number;       // 0..1000, default: 3
  window_days?: number; // 7..365,  default: 90
}

// ─── GET /api/reviews/top/global/ ────────────────────────────────────────────
// AllowAny – clasament global după bayes_score DESC
// Returnează LawyerTopEntrySerializer[]

export async function getTopGlobal(
  params?: TopParams,
  fetchOptions?: { revalidate?: number }
): Promise<LawyerTopEntry[]> {
  const apiBase = getApiBase();

  const qs = new URLSearchParams();
  if (params?.limit != null)       qs.set("limit",       String(params.limit));
  if (params?.n_min != null)       qs.set("n_min",       String(params.n_min));
  if (params?.window_days != null) qs.set("window_days", String(params.window_days));

  const url = `${apiBase}${PREFIX}/top/global/?${qs.toString()}`;
  return serverPublicJsonFetchUrl<LawyerTopEntry[]>(url, {
    next: {
      revalidate: fetchOptions?.revalidate ?? 300,
      tags: ["top-lawyers-global"],
    },
  });
}

// ─── GET /api/reviews/top/city/?city=<city_key>&... ──────────────────────────
// AllowAny – clasament filtrat pe city_key (normalizat, fără diacritice)
// Backend face normalize_city_key() pe `city` query param,
// noi facem același lucru client-side pentru consistență.
// Returnează LawyerTopEntrySerializer[]

export async function getTopCity(
  city: string,
  params?: TopParams,
  fetchOptions?: { revalidate?: number }
): Promise<LawyerTopEntry[]> {
  const apiBase = getApiBase();

  // Normalizăm la fel ca backend-ul (NFKD, lowercase, no diacritics, collapse spaces)
  const cityKey = normalizeCity(city);
  if (!cityKey) {
    throw new Error("[review] getTopCity: parametrul 'city' nu poate fi gol");
  }

  const qs = new URLSearchParams();
  qs.set("city", cityKey);
  if (params?.limit != null)       qs.set("limit",       String(params.limit));
  if (params?.n_min != null)       qs.set("n_min",       String(params.n_min));
  if (params?.window_days != null) qs.set("window_days", String(params.window_days));

  const url = `${apiBase}${PREFIX}/top/city/?${qs.toString()}`;
  return serverPublicJsonFetchUrl<LawyerTopEntry[]>(url, {
    next: {
      revalidate: fetchOptions?.revalidate ?? 300,
      tags: ["top-lawyers-city"],
    },
  });
}
