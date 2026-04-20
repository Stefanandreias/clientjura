type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[];

export type ClientInit = RequestInit & {
  csrf?: boolean;      // dacă vrei să trimită X-CSRFToken din cookie
  timeoutMs?: number;  // timeout pentru request (implicit 20s)
};

// Citește un cookie din document.cookie (doar în client)
function getCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error("Request timeout")), ms);
    p.then(
      (v) => {
        clearTimeout(id);
        resolve(v);
      },
      (e) => {
        clearTimeout(id);
        reject(e);
      }
    );
  });
}

function isFormData(body: any): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}

function isBlob(body: any): body is Blob {
  return typeof Blob !== "undefined" && body instanceof Blob;
}

/* ------------------------------- Core fetcher ------------------------------ */

export async function clientFetch(input: string, init: ClientInit = {}): Promise<Response> {
  const {
    csrf = false,
    timeoutMs = 20_000,
    headers: initHeaders,
    body,
    ...rest
  } = init;

  const headers = new Headers(initHeaders);

  // Dacă avem body JSON și NU e FormData/Blob, asigură-te că setăm content-type
  const sendingMultipart = isFormData(body);
  const sendingBlob = isBlob(body);

  // Atenție: nu setăm Content-Type pentru FormData/Blob
  if (!sendingMultipart && !sendingBlob) {
    if (body !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
  }

  // CSRF pentru metode care modifică + când e solicitat explicit
  const method = (rest.method || "GET").toUpperCase();
  const mayMutate = method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";
  if (csrf && mayMutate && !headers.has("X-CSRFToken")) {
    const token = getCookie("csrftoken");
    if (token) headers.set("X-CSRFToken", token);
  }

  const exec = fetch(input, {
    ...rest,
    headers,
    body,
    credentials: "include", // IMPORTANT pentru session cookie
  });

  return withTimeout(exec, timeoutMs);
}

/* ----------------------------- JSON conveniences --------------------------- */

export async function clientJSON<T = unknown>(input: string, init: ClientInit = {}): Promise<T> {
  const res = await clientFetch(input, init);
  const text = await res.text();

  // Tolerant la răspuns 204 / gol
  const parse = () => (text ? JSON.parse(text) : (null as any));

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = parse();
      // încearcă să extragi o eroare utilă (DRF/Django)
      message =
        (data?.detail as string) ||
        (data?.error as string) ||
        (typeof data === "string" ? data : message);
    } catch {
      // ignoră, rămâne mesajul default
    }
    throw new Error(message);
  }

  return text ? (JSON.parse(text) as T) : (null as T);
}

/* ------------------------------- Sugar methods ----------------------------- */

export const http = {
  get: <T = unknown>(path: string, init?: Omit<ClientInit, "method">) =>
    clientJSON<T>(path, { ...init, method: "GET" }),

  post: <T = unknown>(path: string, body?: Json | FormData | Blob, init?: Omit<ClientInit, "method" | "body">) =>
    clientJSON<T>(path, {
      ...init,
      method: "POST",
      csrf: true,
      // dacă e JSON, îl serializăm aici; altfel trimitem ca atare (FormData/Blob)
      body: body instanceof FormData || body instanceof Blob ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  put: <T = unknown>(path: string, body?: Json | FormData | Blob, init?: Omit<ClientInit, "method" | "body">) =>
    clientJSON<T>(path, {
      ...init,
      method: "PUT",
      csrf: true,
      body: body instanceof FormData || body instanceof Blob ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  patch: <T = unknown>(path: string, body?: Json | FormData | Blob, init?: Omit<ClientInit, "method" | "body">) =>
    clientJSON<T>(path, {
      ...init,
      method: "PATCH",
      csrf: true,
      body: body instanceof FormData || body instanceof Blob ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  del: <T = unknown>(path: string, init?: Omit<ClientInit, "method">) =>
    clientJSON<T>(path, { ...init, method: "DELETE", csrf: true }),
};
