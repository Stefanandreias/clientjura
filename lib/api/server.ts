import { headers as nextHeaders, cookies as nextCookies } from "next/headers";

/* --------------------------------- Tipuri --------------------------------- */

export type ServerInit = RequestInit & {
  csrf?: boolean;       // atașează X-CSRFToken din cookie când metoda modifică
  revalidate?: number;  // next: revalidate (secunde)
  tags?: string[];      // next: tags (pentru revalidare pe tag)
};

/* -------------------------------- Helpers --------------------------------- */

function isFormData(body: unknown): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}
function isBlob(body: unknown): body is Blob {
  return typeof Blob !== "undefined" && body instanceof Blob;
}
function mutates(method = "GET") {
  const m = method.toUpperCase();
  return m === "POST" || m === "PUT" || m === "PATCH" || m === "DELETE";
}

/* ------------------------------- Core fetcher ------------------------------ */

export async function serverFetch(input: string, init: ServerInit = {}): Promise<Response> {
  const { csrf = false, revalidate, tags, headers: initHeaders, body, ...rest } = init;

  const headers = new Headers(initHeaders);

  // 1) Propagă cookie-urile request-ului curent (✅ await pe headers())
  const hdrs = await nextHeaders();
  const incomingCookie = hdrs.get("cookie");
  if (incomingCookie) headers.set("cookie", incomingCookie);

  // 2) Content-Type auto pentru JSON (NU pentru FormData/Blob)
  const sendingMultipart = isFormData(body);
  const sendingBlob = isBlob(body);
  if (!sendingMultipart && !sendingBlob) {
    if (body !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
  }

  // 3) CSRF dacă e cerut și metoda modifică (✅ await pe cookies())
  if (csrf && mutates(rest.method)) {
    if (!headers.has("X-CSRFToken")) {
      const cookieStore = await nextCookies();
      const csrftoken = cookieStore.get("csrftoken")?.value;
      if (csrftoken) headers.set("X-CSRFToken", csrftoken);
    }
  }

  // 4) Fetch către path-ul dat; next:{...} pentru caching ISR
  return fetch(input, {
    ...rest,
    headers,
    credentials: "include",
    next: { revalidate, tags },
    body,
  });
}

/* ----------------------------- JSON convenience --------------------------- */

export async function serverJSON<T = unknown>(input: string, init: ServerInit = {}): Promise<T> {
  const res = await serverFetch(input, init);
  const text = await res.text();

  const parse = () => (text ? JSON.parse(text) : (null as any));

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = parse();
      message =
        (data?.detail as string) ||
        (data?.error as string) ||
        (typeof data === "string" ? data : message);
    } catch {
      // păstrăm mesajul default
    }
    throw new Error(message);
  }

  return text ? (JSON.parse(text) as T) : (null as T);
}

/* -------------------------------- Sugar API -------------------------------- */

export const httpServer = {
  get:  <T = unknown>(path: string, init?: Omit<ServerInit, "method">) =>
    serverJSON<T>(path, { ...init, method: "GET" }),

  post: <T = unknown>(path: string, body?: unknown, init?: Omit<ServerInit, "method" | "body">) =>
    serverJSON<T>(path, {
      ...init,
      method: "POST",
      csrf: true,
      body: body instanceof FormData || body instanceof Blob ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  put:  <T = unknown>(path: string, body?: unknown, init?: Omit<ServerInit, "method" | "body">) =>
    serverJSON<T>(path, {
      ...init,
      method: "PUT",
      csrf: true,
      body: body instanceof FormData || body instanceof Blob ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  patch:<T = unknown>(path: string, body?: unknown, init?: Omit<ServerInit, "method" | "body">) =>
    serverJSON<T>(path, {
      ...init,
      method: "PATCH",
      csrf: true,
      body: body instanceof FormData || body instanceof Blob ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  del:  <T = unknown>(path: string, init?: Omit<ServerInit, "method">) =>
    serverJSON<T>(path, { ...init, method: "DELETE", csrf: true }),
};