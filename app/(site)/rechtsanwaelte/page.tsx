// app/(site)/rechtsanwaelte/page.tsx
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { unstable_cache } from "next/cache";

import {
  getFilteredLawyersRSC,
  getPublicTaxonomyRSC,
  getTopCityLawyersRSC,
  type FilterParams,
} from "@/lib/services/lawyers";

import { LawyerCard } from "./components/LawyerCard";
import { LawyerCardSkeleton } from "./components/LawyerCardsSkeleton";
import { FilterSidebar } from "./components/FilterSideBar";
import { TopBar } from "./components/TopBar";
import { Breadcrumbs } from "./components/Breadcrumbs";
import { buildBreadcrumbs } from "@/lib/breadcrumbs/builder";
import { MobileFilterBar } from "./components/MobileFilterBar";
import { ActiveFiltersChips } from "./components/ActiveFiltersChips";
import TopCityLawyersCarousel, {
  type CityTopLawyer,
} from "@/components/home/TopCityLawyersCarousel";

/* === CACHED TAXONOMY === */
const getCachedTaxonomy = unstable_cache(async () => getPublicTaxonomyRSC(), ["taxonomy"], {
  revalidate: 3600,
  tags: ["taxonomy"],
});

/**
 * Cache pentru rezultate filtrate (evită 2–3 hit-uri identice către backend,
 * deoarece avem mai multe Suspense sections care cer aceleași date).
 */
const getCachedFilteredLawyers = unstable_cache(
  async (params: FilterParams) => getFilteredLawyersRSC(params),
  ["filtered-lawyers"],
  { revalidate: 30, tags: ["filtered-lawyers"] }
);

/**
 * Cache pentru top pe oraș.
 */
const getCachedTopCityLawyers = unstable_cache(
  async (city: string, limit: number, n_min: number, window_days: number) =>
    getTopCityLawyersRSC({ city, limit, n_min, window_days }),
  ["top-city-lawyers"],
  { revalidate: 60, tags: ["top-city-lawyers"] }
);

/* === Helpers === */
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseParams(obj: Record<string, unknown>, taxonomy?: any): FilterParams {
  const cityRaw = typeof obj.city === "string" ? obj.city : undefined;
  const categoryIdRaw = typeof obj.category_id === "string" ? obj.category_id : undefined;
  const subcategoryIdRaw = typeof obj.subcategory_id === "string" ? obj.subcategory_id : undefined;
  const sortRaw = typeof obj.sort === "string" ? obj.sort : undefined;
  const pageRaw = typeof obj.page === "string" ? obj.page : undefined;

  const categorySlugRaw =
    typeof (obj as any).category === "string" ? ((obj as any).category as string) : undefined;
  const subcategorySlugRaw =
    typeof (obj as any).subcategory === "string" ? ((obj as any).subcategory as string) : undefined;

  const languagesRaw = (obj as any).languages;
  const experienceRaw = typeof obj.experience === "string" ? obj.experience : undefined;

  const ratingRaw = (obj as any).rating;

  let languages: string[] | undefined;

  if (Array.isArray(languagesRaw)) {
    languages = languagesRaw.filter((l): l is string => typeof l === "string");
  } else if (typeof languagesRaw === "string") {
    languages = languagesRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  let rating: string[] | undefined;

  if (Array.isArray(ratingRaw)) {
    rating = ratingRaw.filter((r): r is string => typeof r === "string");
  } else if (typeof ratingRaw === "string") {
    rating = [ratingRaw];
  }

  let city: string | undefined;
  if (cityRaw) {
    try {
      city = decodeURIComponent(cityRaw);
    } catch {
      city = cityRaw;
    }
  }

  let category_id = categoryIdRaw && UUID_RE.test(categoryIdRaw) ? categoryIdRaw : undefined;
  let subcategory_id =
    subcategoryIdRaw && UUID_RE.test(subcategoryIdRaw) ? subcategoryIdRaw : undefined;

  if (taxonomy && Array.isArray(taxonomy.categories)) {
    if (subcategorySlugRaw) {
      for (const cat of taxonomy.categories) {
        const foundSub = (cat.subcategories || []).find((s: any) => s.slug === subcategorySlugRaw);
        if (foundSub) {
          subcategory_id = foundSub.id;
          category_id = cat.id;
          break;
        }
      }
    } else if (categorySlugRaw) {
      const cat = taxonomy.categories.find((c: any) => c.slug === categorySlugRaw);
      if (cat) category_id = cat.id;
    }
  }

  const sort =
    sortRaw === "price_from" || sortRaw === "-price_from"
      ? (sortRaw as FilterParams["sort"])
      : undefined;

  const pageNum = Number(pageRaw ?? 1);
  const page = Number.isFinite(pageNum) && pageNum > 1 ? pageNum : 1;

  return {
    city: city?.trim() || undefined,
    subcategory_id: subcategory_id || undefined,
    category_id: subcategory_id ? undefined : category_id,
    sort,
    page,
    languages: languages && languages.length > 0 ? languages : undefined,
    experience: experienceRaw,
    rating: rating && rating.length > 0 ? rating : undefined,
  };
}

function buildCanonicalPath(params: FilterParams, taxonomy: any) {
  const q = new URLSearchParams();
  if (params.city) q.set("city", params.city);

  const cat = (taxonomy.categories || []).find((c: any) => c.id === params.category_id);
  const allSubs = (taxonomy.categories || []).flatMap((c: any) => c.subcategories || []);
  const sub = allSubs.find((s: any) => s.id === params.subcategory_id);

  if (sub?.slug) q.set("subcategory", sub.slug);
  else if (cat?.slug) q.set("category", cat.slug);

  const query = q.toString();
  return "/rechtsanwaelte" + (query ? `?${query}` : "");
}

function withParam(urlBase: string, params: URLSearchParams, key: string, val?: string) {
  const next = new URLSearchParams(params);
  if (val == null || val === "") next.delete(key);
  else next.set(key, val);
  return `${urlBase}?${next.toString()}`;
}

function buildPageTitle(params: FilterParams, taxonomy: any) {
  const cat = taxonomy.categories.find((c: any) => c.id === params.category_id);
  const subInCat = taxonomy.categories.flatMap((c: any) =>
    c.subcategories.map((s: any) => ({ parentTitle: c.title, sub: s }))
  );
  const sub = subInCat.find((x: any) => x.sub.id === params.subcategory_id);

  const titleParts = ["Avocați"];
  if (sub?.sub?.title) titleParts.push(sub.sub.title);
  else if (cat?.title) titleParts.push(cat.title);

  if (params.city) titleParts.push(`în ${params.city}`);
  return titleParts.join(" ");
}

/* === Airbnb-like pagination helper === */
const getPageItems = (page: number, totalPages: number): (number | "dots")[] => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, 4, "dots", totalPages];
  if (page >= totalPages - 2)
    return [1, "dots", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, "dots", page - 1, page, page + 1, "dots", totalPages];
};

/* === Metadata === */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const spPlain: Record<string, unknown> = { ...sp };

  const taxonomy = await getCachedTaxonomy();
  const params = parseParams(spPlain, taxonomy);
  const title = buildPageTitle(params, taxonomy);

  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "enact.ro";
  const proto = (h.get("x-forwarded-proto") || "https").split(",")[0].trim();
  const baseUrl = `${proto}://${host}`;
  const canonicalPath = buildCanonicalPath(params, taxonomy);

  return {
    title: `${title} | Enact`,
    description:
      "Găsește rapid avocați verificați, cu prețuri și servicii clare. Filtrează după oraș și specializare.",
    alternates: { canonical: baseUrl + canonicalPath },
    robots: { index: true, follow: true },
  };
}

/* === Map Helper === */
function buildCategoryMap(taxonomy: any): Map<string, string> {
  const map = new Map<string, string>();
  taxonomy.categories.forEach((cat: any) => {
    if (cat.slug) map.set(cat.slug, cat.title);
    cat.subcategories?.forEach((sub: any) => {
      if (sub.slug) map.set(sub.slug, sub.title);
    });
  });
  return map;
}

/* === BREADCRUMBS SECTION === */
async function BreadcrumbsSection({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const taxonomy = await getCachedTaxonomy();
  const params = parseParams(sp as Record<string, unknown>, taxonomy);

  const cat = taxonomy.categories.find((c: any) => c.id === params.category_id);
  const subInCat = taxonomy.categories.flatMap((c: any) =>
    c.subcategories.map((s: any) => ({ parentTitle: c.title, sub: s }))
  );
  const sub = subInCat.find((x: any) => x.sub.id === params.subcategory_id);

  const breadcrumbItems = buildBreadcrumbs({
    city: params.city,
    categoryId: params.category_id,
    categoryTitle: cat?.title,
    subcategoryId: params.subcategory_id,
    subcategoryTitle: sub?.sub?.title,
  });

  return <Breadcrumbs items={breadcrumbItems} />;
}

/* === FILTER SIDEBAR SECTION === */
async function FilterSidebarSection({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const taxonomy = await getCachedTaxonomy();
  const params = parseParams(sp as Record<string, unknown>, taxonomy);

  const data = await getCachedFilteredLawyers(params);

  return <FilterSidebar filterStats={data.filter_stats} categories={taxonomy.categories} />;
}

/* === MOBILE FILTER BAR SECTION === */
async function MobileFilterBarSection({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const taxonomy = await getCachedTaxonomy();
  const params = parseParams(sp as Record<string, unknown>, taxonomy);

  const data = await getCachedFilteredLawyers(params);

  return <MobileFilterBar filterStats={data.filter_stats} totalCount={data.count} />;
}

/* === ACTIVE FILTERS CHIPS SECTION === */
async function ActiveFiltersChipsSection({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const taxonomy = await getCachedTaxonomy();
  const categoryMap = buildCategoryMap(taxonomy);

  // componenta citește searchParams din URL intern, aici îi dăm doar map-ul
  return <ActiveFiltersChips categoryLabels={categoryMap} />;
}

/* === MAIN CONTENT === */
async function MainContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const taxonomy = await getCachedTaxonomy();
  const params = parseParams(sp as Record<string, unknown>, taxonomy);

  const [data, topCityRaw] = await Promise.all([
    getCachedFilteredLawyers(params),
    params.city ? getCachedTopCityLawyers(params.city, 10, 3, 30) : Promise.resolve(null),
  ]);

  const topCityItems: CityTopLawyer[] =
    topCityRaw?.map((r: any) => ({
      id: r.lawyer_id,
      name: r.lawyer_business_name,
      slug: r.lawyer_slug,
      avatarUrl: r.lawyer_avatar_url,
      avgRating: r.avg_rating ? Number(r.avg_rating) : undefined,
    })) ?? [];

  const shouldShowTopCity = Boolean(params.city) && topCityItems.length >= 2;

  const title = buildPageTitle(params, taxonomy);
  const resultCount = data.count;

  // Pagination Logic Setup
  const urlBase = "/rechtsanwaelte";
  const spParams = new URLSearchParams();

  if (params.city) spParams.set("city", params.city);

  const cat = (taxonomy.categories || []).find((c: any) => c.id === params.category_id);
  const allSubs = (taxonomy.categories || []).flatMap((c: any) => c.subcategories || []);
  const sub = allSubs.find((s: any) => s.id === params.subcategory_id);

  if (sub?.slug) spParams.set("subcategory", sub.slug);
  else if (cat?.slug) spParams.set("category", cat.slug);

  if (params.sort) spParams.set("sort", params.sort);

  if (params.languages && params.languages.length > 0) {
    spParams.set("languages", params.languages.join(","));
  }
  if (params.experience) spParams.set("experience", params.experience);

  if (params.rating && params.rating.length > 0) {
    spParams.delete("rating");
    params.rating.forEach((r: string) => spParams.append("rating", r));
  }

  const page = params.page ?? 1;

  // ⚠️ ține-l sincron cu backend-ul / serviciul (dacă backend-ul folosește alt page_size)
  const pageSize = 6;

  const total = data.count;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  const prevHref = hasPrev ? withParam(urlBase, spParams, "page", String(page - 1)) : null;
  const nextHref = hasNext ? withParam(urlBase, spParams, "page", String(page + 1)) : null;

  const pageHref = (pageNum: number) => withParam(urlBase, spParams, "page", String(pageNum));
  const pageItems = getPageItems(page, totalPages);

  return (
    <>
      <TopBar
        title={title}
        resultCount={resultCount}
        currentSort={params.sort}
        city={params.city}
        categories={taxonomy.categories}
      />

      {shouldShowTopCity ? (
        <TopCityLawyersCarousel cityLabel={params.city!} items={topCityItems} autoSeconds={55} />
      ) : null}

      {/* Cards */}
      <ul className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {data.results.map((lawyer: any, index: number) => (
          <LawyerCard
            key={lawyer.lawyer_id}
            lawyer_id={lawyer.lawyer_id}
            business_name={lawyer.business_name}
            avatar_url={lawyer.avatar_url}
            address={lawyer.address}
            languages={lawyer.languages}
            categories={lawyer.categories}
            subcategories={lawyer.subcategories}
            price_from={lawyer.price_from}
            priority={index < 3}
            years_of_experience={lawyer.years_of_experience}
            kyc_status={lawyer.kyc_status}
            legal_verified={lawyer.legal_verified}
            avg_rating={lawyer.avg_rating}
            reviews_count={lawyer.reviews_count}
          />
        ))}
      </ul>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12">
          {/* Mobile Pagination */}
          <div className="flex items-center justify-around px-4 lg:hidden">
            {prevHref ? (
              <Link
                href={prevHref}
                aria-label="Pagina anterioară"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
              >
                <span className="text-base leading-none">‹</span>
              </Link>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-300"
              >
                <span className="text-base leading-none">‹</span>
              </span>
            )}

            {nextHref ? (
              <Link
                href={nextHref}
                aria-label="Pagina următoare"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-[0_4px_10px_rgba(0,0,0,0.12)]"
              >
                <span className="text-base leading-none">›</span>
              </Link>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-300"
              >
                <span className="text-base leading-none">›</span>
              </span>
            )}
          </div>

          {/* Desktop Pagination */}
          <div className="hidden lg:flex justify-end">
            <nav className="inline-flex items-center gap-2 text-sm" aria-label="Paginare rezultate">
              {prevHref ? (
                <Link
                  href={prevHref}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 hover:bg-neutral-100"
                  aria-label="Pagina anterioară"
                >
                  <span className="text-lg leading-none">‹</span>
                </Link>
              ) : (
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-300 cursor-default"
                  aria-hidden="true"
                >
                  <span className="text-lg leading-none">‹</span>
                </span>
              )}

              {pageItems.map((item, idx) =>
                item === "dots" ? (
                  <span
                    key={`dots-${idx}`}
                    className="inline-flex h-8 w-8 items-center justify-center text-neutral-500"
                    aria-hidden="true"
                  >
                    …
                  </span>
                ) : (
                  <Link
                    key={item}
                    href={pageHref(item)}
                    aria-current={item === page ? "page" : undefined}
                    className={
                      item === page
                        ? "inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-white text-sm font-medium"
                        : "inline-flex h-8 w-8 items-center justify-center rounded-full text-sm text-neutral-700 hover:bg-neutral-100"
                    }
                  >
                    {item}
                  </Link>
                )
              )}

              {nextHref ? (
                <Link
                  href={nextHref}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 hover:bg-neutral-100"
                  aria-label="Pagina următoare"
                >
                  <span className="text-lg leading-none">›</span>
                </Link>
              ) : (
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-300 cursor-default"
                  aria-hidden="true"
                >
                  <span className="text-lg leading-none">›</span>
                </span>
              )}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

/* === SKELETONS === */
function BreadcrumbsSkeleton() {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
      </div>
    </div>
  );
}

function MainContentSkeleton() {
  return (
    <>
      <div className="bg-white rounded-lg shadow-sm mb-6">
        <div className="px-4 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="h-8 w-48 bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-size-[200%_100%] animate-shimmer rounded" />
            <div className="h-5 w-24 bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-size-[200%_100%] animate-shimmer rounded" />
          </div>
        </div>
        <div className="px-4 py-3 flex gap-3">
          <div className="h-10 w-64 bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-size-[200%_100%] animate-shimmer rounded-full" />
        </div>
      </div>

      <ul className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <LawyerCardSkeleton key={i} />
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-center gap-2">
        <div className="h-10 w-24 bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-size-[200%_100%] animate-shimmer rounded-lg" />
        <div className="h-10 w-32 bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-size-[200%_100%] animate-shimmer rounded-lg" />
        <div className="h-10 w-24 bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-size-[200%_100%] animate-shimmer rounded-lg" />
      </div>
    </>
  );
}

function FilterSidebarSkeleton() {
  return (
    <aside className="hidden lg:flex lg:flex-[1_0_auto] lg:w-[24%]">
      <div className="bg-white rounded-lg p-4 shadow-sm w-full sticky top-4">
        <div className="h-6 w-16 bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-size-[200%_100%] animate-shimmer rounded mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="h-4 w-4 bg-gray-200 rounded" />
              <div className="h-4 w-20 bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-size-[200%_100%] animate-shimmer rounded" />
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

/* === PAGE === */
export default function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-277.5 mx-auto">
        <Suspense fallback={null}>
          <MobileFilterBarSection searchParams={searchParams} />
        </Suspense>

        <Suspense fallback={null}>
          <ActiveFiltersChipsSection searchParams={searchParams} />
        </Suspense>

        <section className="md:px-2 md:py-12">
          <div className="hidden lg:block">
            <Suspense fallback={<BreadcrumbsSkeleton />}>
              <BreadcrumbsSection searchParams={searchParams} />
            </Suspense>
          </div>

          <div className="flex flex-col lg:flex-row lg:gap-6">
            <Suspense fallback={<FilterSidebarSkeleton />}>
              <FilterSidebarSection searchParams={searchParams} />
            </Suspense>

            <div className="w-full lg:flex-[1_1_auto] lg:min-w-0 flex flex-col">
              <Suspense fallback={<MainContentSkeleton />}>
                <MainContent searchParams={searchParams} />
              </Suspense>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
