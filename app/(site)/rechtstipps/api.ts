// app/(site)/rechtstipps/api.ts
//
// SERVER-ONLY data layer for the Rechtstipps section. Every backend call runs
// on the server and attaches the secret X-API-KEY header (ARTICLE_API_SECRET_KEY)
// — that key is NEVER exposed to the browser and must NOT use a NEXT_PUBLIC_
// name. The functions here map the Django/DRF `blog` responses into the stable
// view-model shapes the existing server components already render.
//
// Endpoints used:
//   GET /api/blog/articles/                 (list: latest / search / category / popular)
//   GET /api/blog/articles/?is_featured=true
//   GET /api/blog/articles/by-slug/<slug>/  (public slug detail)
//   GET /api/blog/articles/top-authors/
//   GET /api/blog/categories/
//
// This module is server-only by construction: it reads ARTICLE_API_SECRET_KEY,
// a non-NEXT_PUBLIC_ env var that Next never inlines into client bundles. It is
// imported exclusively by Server Components in this section.

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");
const API_SECRET = process.env.ARTICLE_API_SECRET_KEY ?? "";

// ── View-model types (shapes the UI components consume) ─────────────────────

export type UiCategory = { slug: string; name: string };

export type UiAuthor = {
  slug: string | null;
  name: string;
  initials: string;
  /** Subtle on-brand fill for the initials monogram (deterministic). */
  avatarBg: string;
  /** Profile photo URL (backend author_avatar) or null → monogram fallback. */
  avatarUrl: string | null;
  role: string;
  firm: string;
  verified: boolean;
  /** Public lawyer profile route, e.g. /anwalt/<slug>. */
  profileUrl: string;
  bio: string;
};

export type UiTocItem = { id: string; label: string };

export type UiArticleCard = {
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  categoryName: string;
  publishedAt: string;
  updatedAt: string;
  /** Pre-formatted, e.g. "7 Min.". */
  readingTime: string;
  /** Public URL or null → render-time placeholder fallback. */
  coverImage: string | null;
  author: UiAuthor | null;
  tags: string[];
  viewCount: number;
  isFeatured: boolean;
};

export type UiArticleDetail = UiArticleCard & {
  metaDescription: string | null;
  contentHtml: string;
  toc: UiTocItem[];
  shareCount: number;
  related: UiArticleCard[];
  moreFromAuthor: UiArticleCard[];
};

export type UiTopAuthor = { author: UiAuthor; count: number };

export type ArticleList = {
  items: UiArticleCard[];
  count: number;
  hasNext: boolean;
};

// ── Internal fetch helper (server-side, API-key protected) ──────────────────

type FetchOpts = { revalidate?: number; tags?: string[] };

async function blogFetch<T>(path: string, opts: FetchOpts = {}): Promise<T | null> {
  if (!API_BASE) {
    console.error("[rechtstipps/api] NEXT_PUBLIC_API_BASE_URL is missing");
    return null;
  }
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: {
        Accept: "application/json",
        "X-API-KEY": API_SECRET, // server-only secret — never reaches the browser
      },
      next: {
        revalidate: opts.revalidate ?? 600,
        tags: opts.tags ?? ["rechtstipps"],
      },
    });
    if (!res.ok) {
      if (res.status !== 404) {
        console.error(`[rechtstipps/api] ${path} → ${res.status} ${res.statusText}`);
      }
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.error(`[rechtstipps/api] ${path} failed:`, err);
    return null;
  }
}

// ── Raw backend shapes (only the fields we read) ────────────────────────────

type RawCategory = { slug: string; name: string };

type RawArticle = {
  slug: string;
  title: string;
  excerpt: string | null;
  meta_description?: string | null;
  featured_image: string | null;
  category_name: string;
  category_slug: string;
  author_name: string | null;
  author_slug: string | null;
  author_avatar?: string | null;
  author_verified?: boolean;
  author_role?: string;
  author_city?: string;
  author_profile_url?: string;
  author_bio?: string;
  reading_time: number;
  view_count?: number;
  share_count?: number;
  is_featured?: boolean;
  tags: string[] | null;
  published_at: string | null;
  updated_at: string | null;
  content_html?: string | null;
  toc?: { id: string; text: string; level: number }[] | null;
  related?: RawArticle[];
  more_from_author?: RawArticle[];
};

type Paginated<T> = { count: number; next: string | null; results: T[] };

type RawTopAuthor = {
  name: string;
  slug: string | null;
  profile_url: string;
  verified: boolean;
  role: string;
  city: string;
  avatar_url: string | null;
  published_count: number;
};

// ── Mapping helpers ─────────────────────────────────────────────────────────

const AVATAR_PALETTE = [
  "#004134", "#38443a", "#0f3d3a", "#013026", "#22302b",
  "#43522e", "#2a3320", "#0a5a48",
];

function pickAvatarBg(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

function initialsOf(name: string): string {
  const words = name.replace(/^(Dr\.|Mag\.|Prof\.|Dipl\.-?\w*)\s+/gi, "").trim().split(/\s+/);
  const letters = words.slice(0, 2).map((w) => w[0] ?? "").join("");
  return (letters || name.slice(0, 2)).toUpperCase();
}

function formatReadingTime(minutes: number): string {
  const m = Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes) : 1;
  return `${m} Min.`;
}

function mapAuthor(raw: RawArticle): UiAuthor | null {
  const name = (raw.author_name ?? "").trim();
  if (!name) return null;
  const slug = raw.author_slug ?? null;
  const role = (raw.author_role ?? "").trim();
  const city = (raw.author_city ?? "").trim();
  const roleLine = [role, city].filter(Boolean).join(" · ");
  return {
    slug,
    name,
    initials: initialsOf(name),
    avatarBg: pickAvatarBg(slug || name),
    avatarUrl: (raw.author_avatar ?? "").trim() || null,
    role: roleLine || raw.category_name || "",
    firm: roleLine || name,
    verified: Boolean(raw.author_verified),
    profileUrl: raw.author_profile_url || (slug ? `/anwalt/${slug}` : "#"),
    bio: (raw.author_bio ?? "").trim(),
  };
}

function mapCard(raw: RawArticle): UiArticleCard {
  const cover = (raw.featured_image ?? "").trim();
  return {
    slug: raw.slug,
    title: raw.title,
    excerpt: raw.excerpt ?? "",
    categorySlug: raw.category_slug,
    categoryName: raw.category_name,
    publishedAt: raw.published_at ?? "",
    updatedAt: raw.updated_at ?? raw.published_at ?? "",
    readingTime: formatReadingTime(raw.reading_time),
    coverImage: cover.length > 0 ? cover : null,
    author: mapAuthor(raw),
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    viewCount: raw.view_count ?? 0,
    isFeatured: Boolean(raw.is_featured),
  };
}

function mapDetail(raw: RawArticle): UiArticleDetail {
  return {
    ...mapCard(raw),
    metaDescription: raw.meta_description ?? null,
    contentHtml: raw.content_html ?? "",
    toc: (raw.toc ?? []).map((t) => ({ id: t.id, label: t.text })),
    shareCount: raw.share_count ?? 0,
    related: (raw.related ?? []).map(mapCard),
    moreFromAuthor: (raw.more_from_author ?? []).map(mapCard),
  };
}

function unwrapList(data: Paginated<RawArticle> | RawArticle[] | null): {
  results: RawArticle[];
  count: number;
  hasNext: boolean;
} {
  if (!data) return { results: [], count: 0, hasNext: false };
  if (Array.isArray(data)) return { results: data, count: data.length, hasNext: false };
  return {
    results: data.results ?? [],
    count: data.count ?? (data.results?.length ?? 0),
    hasNext: Boolean(data.next),
  };
}

// ── Public data functions ───────────────────────────────────────────────────

export async function getCategories(): Promise<UiCategory[]> {
  const data = await blogFetch<Paginated<RawCategory> | RawCategory[]>(
    "/api/blog/categories/",
    { revalidate: 3600, tags: ["rechtstipps-categories"] }
  );
  const rows = Array.isArray(data) ? data : data?.results ?? [];
  const seen = new Set<string>();
  const out: UiCategory[] = [];
  for (const c of rows) {
    if (!c?.slug || seen.has(c.slug)) continue;
    seen.add(c.slug);
    out.push({ slug: c.slug, name: c.name });
  }
  return out;
}

export async function getArticles(opts: {
  q?: string;
  category?: string;
  author?: string;
  ordering?: string;
  page?: number;
}): Promise<ArticleList> {
  const sp = new URLSearchParams();
  if (opts.q) sp.set("q", opts.q);
  if (opts.category) sp.set("category", opts.category);
  if (opts.author) sp.set("author", opts.author);
  if (opts.ordering) sp.set("ordering", opts.ordering);
  if (opts.page && opts.page > 1) sp.set("page", String(opts.page));
  const query = sp.toString();
  const data = await blogFetch<Paginated<RawArticle> | RawArticle[]>(
    `/api/blog/articles/${query ? `?${query}` : ""}`,
    { revalidate: 600, tags: ["rechtstipps-articles"] }
  );
  const { results, count, hasNext } = unwrapList(data);
  return { items: results.map(mapCard), count, hasNext };
}

export async function getFeaturedArticle(): Promise<UiArticleCard | null> {
  const data = await blogFetch<Paginated<RawArticle> | RawArticle[]>(
    "/api/blog/articles/?is_featured=true",
    { revalidate: 600, tags: ["rechtstipps-featured"] }
  );
  const { results } = unwrapList(data);
  return results.length ? mapCard(results[0]) : null;
}

export async function getPopularArticles(limit = 5): Promise<UiArticleCard[]> {
  const data = await blogFetch<Paginated<RawArticle> | RawArticle[]>(
    "/api/blog/articles/?ordering=-view_count",
    { revalidate: 600, tags: ["rechtstipps-popular"] }
  );
  const { results } = unwrapList(data);
  return results.slice(0, limit).map(mapCard);
}

export async function getTopAuthors(limit = 10): Promise<UiTopAuthor[]> {
  const data = await blogFetch<RawTopAuthor[]>(
    "/api/blog/articles/top-authors/",
    { revalidate: 1800, tags: ["rechtstipps-top-authors"] }
  );
  if (!Array.isArray(data)) return [];
  return data.slice(0, limit).map((a) => ({
    count: a.published_count,
    author: {
      slug: a.slug,
      name: a.name,
      initials: initialsOf(a.name),
      avatarBg: pickAvatarBg(a.slug || a.name),
      avatarUrl: (a.avatar_url ?? "").trim() || null,
      role: [a.role, a.city].filter(Boolean).join(" · "),
      firm: a.name,
      verified: Boolean(a.verified),
      profileUrl: a.profile_url || (a.slug ? `/anwalt/${a.slug}` : "#"),
      bio: "",
    },
  }));
}

export async function getArticleDetail(slug: string): Promise<UiArticleDetail | null> {
  const safe = encodeURIComponent(slug);
  const data = await blogFetch<RawArticle>(`/api/blog/articles/by-slug/${safe}/`, {
    revalidate: 600,
    tags: ["rechtstipps-article", `rechtstipps-article-${slug}`],
  });
  if (!data || !data.slug) return null;
  return mapDetail(data);
}
