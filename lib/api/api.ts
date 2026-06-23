// lib/api/api.ts
// Next 16-friendly fetch wrapper with HttpOnly cookies & CSRF support

import { TokenStorage } from '@/lib/cookies/token-storage';

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "http://localhost:8000";

type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

const JSON_HEADERS: HeadersInit = {
  Accept: "application/json",
};

// ——— utils
function getCookie(name: string) {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

// Cookie-ul de refresh este HttpOnly (setat de Django) — nu poate fi citit din
// document.cookie, deci prezența lui nu se poate detecta din JavaScript.
// La 401 încercăm refresh necondiționat; backend-ul răspunde 400/401 dacă lipsește.

// Rute pe care 401/400 este un răspuns „normal" (credențiale greșite, OTP invalid
// etc.) — aici nu are sens refresh + retry.
const NO_REFRESH_PATHS = [
  "/token/refresh",
  "/login",
  "/signup",
  "/verify-otp",
  "/google-login",
];

function shouldAttemptRefresh(path: string): boolean {
  return !NO_REFRESH_PATHS.some((p) => path.includes(p));
}

function withCsrf(headers: HeadersInit, method: HttpMethod): HeadersInit {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(method)) return headers;
  const token = getCookie("csrftoken") || getCookie("csrfToken") || null;
  return token ? { ...headers, "X-CSRFToken": token } : headers;
}

// ✅ Attach Authorization header cu access_token
function withAuth(headers: HeadersInit): HeadersInit {
  const accessToken = TokenStorage.getAccessToken();
  if (accessToken) {
    return {
      ...headers,
      'Authorization': `Bearer ${accessToken}`,
    };
  }
  return headers;
}

function isFormData(body: any): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}
function isBlob(body: any): body is Blob {
  return typeof Blob !== "undefined" && body instanceof Blob;
}

function makeUrl(path: string) {
  // Returnează mereu URL absolut către Backend
  return `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

// ——— low-level request with 401->refresh retry
async function request<T>(
  path: string,
  options: {
    method?: HttpMethod;
    body?: any;
    headers?: HeadersInit;
    timeoutMs?: number;
  } = {}
): Promise<T> {
  const method: HttpMethod = options.method ?? "GET";
  const isJSON = options.body !== undefined && !isFormData(options.body) && !isBlob(options.body);

  let headers: HeadersInit = { ...JSON_HEADERS, ...(options.headers || {}) };
  if (isJSON) headers = { "Content-Type": "application/json", ...headers };
  headers = withCsrf(headers, method);
  headers = withAuth(headers); 

  const url = makeUrl(path);

  // Controller/timeout per încercare, ca retry-ul de după refresh să aibă
  // propriul timeout (cel vechi era deja consumat de prima cerere).
  const doFetch = async (): Promise<Response> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 20_000);
    try {
      return await fetch(url, {
        method,
        credentials: "include",
        headers,
        body:
          method === "GET"
            ? undefined
            : isJSON
            ? JSON.stringify(options.body ?? {})
            : options.body,
        cache: "no-store",
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }
  };

  let res = await doFetch();

  if (res.status === 401 && shouldAttemptRefresh(path)) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers = withAuth(headers);
      res = await doFetch();
    }
  }

  if (!res.ok) {
    let detail: unknown = undefined;
    try {
      const text = await res.text();
      detail = text ? JSON.parse(text) : undefined;
    } catch {
      /* ignore */
    }
    const errors = (detail as any)?.errors;
    const errorsMessage = errors
      ? Object.values(errors).flat().join(" ")
      : undefined;

    const err: any = new Error(
      (detail as any)?.detail ||
      (detail as any)?.error ||
      errorsMessage ||
      (typeof detail === "string" ? detail : "API request failed")
    );
    err.status = res.status;
    err.body = detail;
    throw err;
  }

  if (res.status === 204) return undefined as unknown as T;
  return (await res.json()) as T;
}

/**
 * Helper autentificat partajat pentru serviciile din lib/services/*.
 * Identic cu transportul folosit intern de `api.*`:
 *  - Authorization: Bearer <access_token> (dacă există)
 *  - credentials: "include" + timeout 20s (configurabil prin timeoutMs)
 *  - refresh-on-401 cu retry o singură dată (mutex pe refresh)
 *  - body JSON serializat automat; FormData/Blob trimise ca atare
 * Erorile aruncate au .status și .body (răspunsul DRF parsat).
 */
export const authedRequest = request;

// Mutex: mai multe 401-uri simultane declanșează un singur request de refresh.
let refreshInFlight: Promise<boolean> | null = null;

function refreshAccessToken(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = refreshToken().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

async function refreshToken(): Promise<boolean> {
  try {
    const res = await fetch(makeUrl("/api/user/token/refresh"), {
      method: "POST",
      credentials: "include",
      headers: withCsrf(JSON_HEADERS, "POST"),
      cache: "no-store",
    });
    
    if (res.ok) {
      const data = await res.json();
      if (data.access_token) {
        TokenStorage.setAccessToken(data.access_token);
        return true;
      }
    }
    TokenStorage.removeAccessToken();
    return false;
  } catch {
    TokenStorage.removeAccessToken();
    return false;
  }
}

// ——— types
export type Lang = "ro" | "en" | "fr" | "it" | "de" | "es";

export interface UserProfile {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone_number?: string | null;
  role: string;
  vendor_type: string | null;
  is_complete: boolean;
  can_access_dashboard: boolean;
  vendor_profile: any | null;
  is_2fa_enabled: boolean;
}

export interface ApiMessage { 
  detail?: string; 
  message?: string;
  success?: boolean;
  error?: string;
}

// ——— Helper: Ensure CSRF token exists
async function ensureCsrfToken(): Promise<void> {
  const existingToken = getCookie("csrftoken") || getCookie("csrfToken");
  if (existingToken) {
    return;
  }

  try {
    const targetUrl = `${BASE_URL}/admin/login/`; 
    
    await fetch(targetUrl, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });
    
    // Așteaptă puțin ca browser-ul să seteze cookie-ul
    await new Promise(resolve => setTimeout(resolve, 100));
  } catch {
    // Ignorăm erorile silentios
  }
}

// ——— AUTH
export const api = {
  // Backend-ul (CheckEmailView) respinge cu 400 cererile fără turnstile_token.
  checkEmailAvailability: (email: string, turnstile_token: string) =>
    request<ApiMessage>("/api/user/check-email", { method: "POST", body: { email, turnstile_token } }),

  signup: (payload: {
    email: string;
    phone_number?: string;
    password: string;
    confirm_password: string;
    first_name: string;
    last_name: string;
  }) => {
    TokenStorage.clearAll();
    return request<ApiMessage>("/api/user/signup", { method: "POST", body: payload });
  },

  login: async (email: string, password: string) => {
    TokenStorage.clearAll();
    
    await ensureCsrfToken();
    
    try {
      const result = await request<{ 
        require_2fa?: boolean; 
        verification_token?: string; 
        access_token?: string;
        user?: UserProfile;
      }>("/api/user/login", { method: "POST", body: { email, password } });
      
      return result;
    } catch (error: any) {
      throw error;
    }
  },

  verifyOtp: (verification_token: string, otp: string) =>
    request<{ success: boolean; access_token?: string; user?: UserProfile }>(
      "/api/user/verify-otp", 
      { method: "POST", body: { verification_token, otp } }
    ),

  resendOtp: (verification_token: string) =>
    request<ApiMessage>("/api/user/resend-otp", { method: "POST", body: { verification_token } }),

  googleLogin: (access_token: string) => {
    TokenStorage.clearAll();
    return request<{ success: boolean; access_token?: string; user?: UserProfile }>(
      "/api/user/google-login", 
      { method: "POST", body: { access_token } }
    );
  },

  logout: (logout_all = false) =>
    request<ApiMessage>("/api/user/logout", { method: "POST", body: { logout_all } }),

  getUserProfile: () => request<{ success: boolean; user: UserProfile }>("/api/user/profile", { method: "GET" }),

  updateProfile: (payload: Partial<Pick<UserProfile, "first_name" | "last_name">>) =>
    request<ApiMessage>("/api/user/profile/update", { method: "PATCH", body: payload }),

  updatePhoneNumber: (phone_number: string) =>
    request<ApiMessage>("/api/user/update-phone", { method: "POST", body: { phone_number } }),

  verifyEmail: async (uid: string, token: string): Promise<ApiMessage> => {
    const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/user/verify-email/${uid}/${token}/`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Accept': 'application/json' },
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : null;

      if (!response.ok) {
        const message = data?.detail || data?.message || data?.error || 'Verification failed';
        const err: any = new Error(message);
        err.status = response.status;
        err.body = data;
        throw err;
      }
      return data as ApiMessage;
    } catch (error: any) {
      throw {
        status: error.status || 500,
        message: error.message || 'Network error',
        body: error.body || {},
      };
    }
  },
  
  // 1. Metoda nouă pentru detectarea opțiunilor (Booking style)
  // Backend-ul (CheckRecoveryMethodsView) respinge cu 400 cererile fără turnstile_token.
  checkRecoveryMethods: (email: string, turnstile_token: string) =>
    request<{
      has_email: boolean;
      has_phone: boolean;
      phone_masked: string | null;
    }>("/api/user/check-recovery-methods", { method: "POST", body: { email, turnstile_token } }),

  // 2. Metoda actualizată care trimite și "method" (email sau sms)
  forgotPassword: (identifier: string, method: "email" | "sms") =>
    request<ApiMessage>("/api/user/forgot-password", { 
      method: "POST", 
      body: { identifier, method } 
    }),

  changePassword: (payload: {
    current_password: string;
    new_password: string;
    confirm_new_password: string;
  }) => request<ApiMessage>("/api/user/change-password", { method: "POST", body: payload }),

  resetPassword: (payload:
    | { token: string; new_password: string; confirm_new_password: string }
    | { otp: string; identifier: string; new_password: string; confirm_new_password: string }
  ) => request<ApiMessage>("/api/user/reset-password", { method: "POST", body: payload }),

  resendResetOtp: (identifier: string) =>
    request<ApiMessage>("/api/user/resend-reset-otp", { method: "POST", body: { identifier } }),

  toggle2FA: (payload: { enable: true; phone_number: string } | { enable: false }) =>
    request<ApiMessage>("/api/user/toggle-2fa", { method: "POST", body: payload }),
  };

export default api;