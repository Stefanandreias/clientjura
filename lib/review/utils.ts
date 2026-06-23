// lib/review/utils.ts

import { TokenStorage } from "@/lib/cookies/token-storage";

// ─── API Base ─────────────────────────────────────────────────────────────────

export function getApiBase(): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
  if (!base) {
    throw new Error("[review] NEXT_PUBLIC_API_BASE_URL is missing in .env");
  }
  return base;
}

// ─── jsonFetch ────────────────────────────────────────────────────────────────
// Funcționează atât în RSC (SSR) cât și CSR.

export async function jsonFetch<T>(
  input: string,
  init?: RequestInit & { next?: { revalidate?: number; tags?: string[] } }
): Promise<T> {
  const res = await fetch(input, {
    headers: { Accept: "application/json" },
    ...init,
  });

  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const body = (await res.json()) as Record<string, unknown>;
      detail =
        (body?.detail as string) ||
        (body?.message as string) ||
        (body?.error as string) ||
        (body?.errors ? JSON.stringify(body.errors) : detail);
    } catch {
      /* ignore parse error */
    }
    throw new Error(`[review] Request failed: ${detail}`);
  }

  if (res.status === 204) return undefined as unknown as T;
  return (await res.json()) as T;
}

// ─── authJsonFetch ────────────────────────────────────────────────────────────
// Exclusiv CSR – TokenStorage citește document.cookie.
// Pe server (RSC), TokenStorage.getAccessToken() returnează null → eroare clară.
// NOTĂ: nu mai e folosit intern — apelurile autentificate din review.ts merg
// prin authedRequest (lib/api/api.ts), care face și refresh-on-401.
// Rămâne exportat pentru compatibilitate.

export async function authJsonFetch<T>(
  input: string,
  init?: RequestInit & { next?: { revalidate?: number; tags?: string[] } }
): Promise<T> {
  const token = TokenStorage.getAccessToken();

  if (!token) {
    // Mesaj explicit: diferențiem SSR (document undefined) de CSR ne-autentificat
    const isServer = typeof document === "undefined";
    throw new Error(
      isServer
        ? "[review] authJsonFetch called server-side – use only in Client Components"
        : "[review] Not authenticated"
    );
  }

  const headers: HeadersInit = {
    Accept: "application/json",
    ...(init?.headers ?? {}),
    Authorization: `Bearer ${token}`,
    // Dacă trimitem body JSON, setăm Content-Type (caller poate suprascrie)
    ...(init?.body != null && typeof init.body === "string"
      ? { "Content-Type": "application/json" }
      : {}),
  };

  return jsonFetch<T>(input, { ...init, headers });
}

// ─── normalizeCity ────────────────────────────────────────────────────────────
// Aliniat cu normalize_city_key() din views.py și tasks.py:
//   strip -> lowercase -> NFKD -> remove combining chars -> collapse spaces

export function normalizeCity(value: string): string {
  if (!value) return "";
  return value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")   // elimină diacritice (Unicode category Mark)
    .replace(/\s+/g, " ")
    .trim();
}