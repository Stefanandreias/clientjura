"use client";

import type { MouseEvent, ReactNode } from "react";
import { Children, useCallback, useMemo } from "react";
import {
  usePathname,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from "next/navigation";

import {
  buildSiteFilteredLawyersUrl,
  type FilterParams,
} from "@/lib/services/lawyers/filters";
import { useFilteredLawyers } from "@/lib/services/lawyers/filters.csr";
import type {
  Paginated,
  PublicCategory,
  PublicLawyerCard,
} from "@/lib/services/lawyers/types";
import { parseFilterSegmentsWithRegion } from "@/lib/url/parse-filters";

import { ActiveFiltersChips } from "./ActiveFiltersChips";
import { FilterSidebar } from "./FilterSideBar";
import { LawyerCard } from "./LawyerCard";
import { LawyerListSkeleton } from "./LawyerCardsSkeleton";
import { MobileFilterBar } from "./MobileFilterBar";
import { TopBar } from "./TopBar";

const LIST_PAGE_SIZE = 24;

type LawyerListingClientProps = {
  initialData: Paginated<PublicLawyerCard>;
  initialParams: FilterParams;
  categories: PublicCategory[];
  cities: string[];
  /** Server-rendered city carousel. It is hidden when the active result set is empty. */
  topCityCarousel?: ReactNode;
};

function parseOptionalNumber(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined;

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function getQueryValues(searchParams: ReadonlyURLSearchParams, key: string): string[] {
  return searchParams
    .getAll(key)
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);
}

function getListingParams(
  pathname: string,
  searchParams: ReadonlyURLSearchParams,
  categories: PublicCategory[],
  cities: string[]
): FilterParams {
  const segments = pathname
    .replace(/^\/rechtsanwaelte\/?/, "")
    .split("/")
    .filter(Boolean);
  const taxonomy = { categories, updated_at: null, popular: [] };
  const pathState = parseFilterSegmentsWithRegion(segments, taxonomy, cities);

  let onlinePriceMin = parseOptionalNumber(searchParams.get("online_price_min"));
  let onlinePriceMax = parseOptionalNumber(searchParams.get("online_price_max"));

  if (
    onlinePriceMin !== undefined &&
    onlinePriceMax !== undefined &&
    onlinePriceMin > onlinePriceMax
  ) {
    onlinePriceMin = undefined;
    onlinePriceMax = undefined;
  }

  const pageCandidate = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageCandidate) && pageCandidate > 1 ? pageCandidate : 1;
  const sortValue = searchParams.get("sort");
  const sort =
    sortValue === "price_from" || sortValue === "-price_from" ? sortValue : undefined;
  const languages = getQueryValues(searchParams, "languages");
  const rating = getQueryValues(searchParams, "rating");

  return {
    city: pathState.regionSlug ? undefined : pathState.city,
    region: pathState.regionSlug,
    subcategory_id: pathState.subcategory_id,
    category_id: pathState.subcategory_id ? undefined : pathState.category_id,
    sort,
    page,
    page_size: LIST_PAGE_SIZE,
    languages: languages.length > 0 ? languages : undefined,
    experience: searchParams.get("experience") || undefined,
    rating: rating.length > 0 ? rating : undefined,
    online_price_min: onlinePriceMin,
    online_price_max: onlinePriceMax,
  };
}

function getPageItems(page: number, totalPages: number): (number | "dots")[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
  if (page <= 3) return [1, 2, 3, 4, "dots", totalPages];
  if (page >= totalPages - 2) {
    return [1, "dots", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "dots", page - 1, page, page + 1, "dots", totalPages];
}

function buildPageUrl(pathname: string, searchParams: ReadonlyURLSearchParams, page: number): string {
  const params = new URLSearchParams(searchParams.toString());
  if (page <= 1) params.delete("page");
  else params.set("page", String(page));

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

function ListingNavigationLink({
  href,
  onNavigate,
  className,
  ariaLabel,
  ariaCurrent,
  children,
}: {
  href: string;
  onNavigate: (url: string) => void;
  className: string;
  ariaLabel?: string;
  ariaCurrent?: "page";
  children: ReactNode;
}) {
  const handleClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      onNavigate(href);
    },
    [href, onNavigate]
  );

  return (
    <a
      href={href}
      onClick={handleClick}
      className={className}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
    >
      {children}
    </a>
  );
}

function LawyerResults({ lawyers }: { lawyers: PublicLawyerCard[] }) {
  return (
    <ul className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {lawyers.map((lawyer, index) => (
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
          slug={lawyer.slug}
        />
      ))}
    </ul>
  );
}

function Pagination({
  total,
  pathname,
  searchParams,
  onNavigate,
}: {
  total: number;
  pathname: string;
  searchParams: ReadonlyURLSearchParams;
  onNavigate: (url: string) => void;
}) {
  const pageCandidate = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageCandidate) && pageCandidate > 1 ? pageCandidate : 1;
  const totalPages = Math.max(1, Math.ceil(total / LIST_PAGE_SIZE));

  if (totalPages <= 1) return null;

  const previousHref = page > 1 ? buildPageUrl(pathname, searchParams, page - 1) : null;
  const nextHref = page < totalPages ? buildPageUrl(pathname, searchParams, page + 1) : null;
  const pageItems = getPageItems(page, totalPages);

  return (
    <div className="mt-12">
      <div className="flex items-center justify-around px-4 lg:hidden">
        {previousHref ? (
          <ListingNavigationLink
            href={previousHref}
            onNavigate={onNavigate}
            ariaLabel="Vorherige Seite"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
          >
            <span className="text-base leading-none">‹</span>
          </ListingNavigationLink>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-300"
          >
            <span className="text-base leading-none">‹</span>
          </span>
        )}

        {nextHref ? (
          <ListingNavigationLink
            href={nextHref}
            onNavigate={onNavigate}
            ariaLabel="Nächste Seite"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-[0_4px_10px_rgba(0,0,0,0.12)]"
          >
            <span className="text-base leading-none">›</span>
          </ListingNavigationLink>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-300"
          >
            <span className="text-base leading-none">›</span>
          </span>
        )}
      </div>

      <div className="hidden lg:flex justify-end">
        <nav className="inline-flex items-center gap-2 text-sm" aria-label="Seitennavigation">
          {previousHref ? (
            <ListingNavigationLink
              href={previousHref}
              onNavigate={onNavigate}
              ariaLabel="Vorherige Seite"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 hover:bg-neutral-100"
            >
              <span className="text-lg leading-none">‹</span>
            </ListingNavigationLink>
          ) : (
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-300 cursor-default"
              aria-hidden="true"
            >
              <span className="text-lg leading-none">‹</span>
            </span>
          )}

          {pageItems.map((item, index) =>
            item === "dots" ? (
              <span
                key={`dots-${index}`}
                className="inline-flex h-8 w-8 items-center justify-center text-neutral-500"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <ListingNavigationLink
                key={item}
                href={buildPageUrl(pathname, searchParams, item)}
                onNavigate={onNavigate}
                ariaCurrent={item === page ? "page" : undefined}
                className={
                  item === page
                    ? "inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-white text-sm font-medium"
                    : "inline-flex h-8 w-8 items-center justify-center rounded-full text-sm text-neutral-700 hover:bg-neutral-100"
                }
              >
                {item}
              </ListingNavigationLink>
            )
          )}

          {nextHref ? (
            <ListingNavigationLink
              href={nextHref}
              onNavigate={onNavigate}
              ariaLabel="Nächste Seite"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 hover:bg-neutral-100"
            >
              <span className="text-lg leading-none">›</span>
            </ListingNavigationLink>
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
  );
}

export function LawyerListingClient({
  initialData,
  initialParams,
  categories,
  cities,
  topCityCarousel,
}: LawyerListingClientProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentParams = useMemo(
    () => getListingParams(pathname, searchParams, categories, cities),
    [pathname, searchParams, categories, cities]
  );
  const initialUrl = useMemo(() => buildSiteFilteredLawyersUrl(initialParams), [initialParams]);
  const {
    data,
    error,
    isLoading,
    isValidating,
    mutate,
  } = useFilteredLawyers(currentParams, {
    initialData,
    initialUrl,
  });
  const visibleData = data ?? initialData;
  const isResultsLoading = isLoading || isValidating;

  const categoryLabels = useMemo(() => {
    const labels = new Map<string, string>();
    categories.forEach((category) => {
      if (category.slug) labels.set(category.slug, category.title);
      category.subcategories.forEach((subcategory) => {
        if (subcategory.slug) labels.set(subcategory.slug, subcategory.title);
      });
    });
    return labels;
  }, [categories]);

  const currentPathState = useMemo(() => {
    const segments = pathname
      .replace(/^\/rechtsanwaelte\/?/, "")
      .split("/")
      .filter(Boolean);
    return parseFilterSegmentsWithRegion(
      segments,
      { categories, updated_at: null, popular: [] },
      cities
    );
  }, [pathname, categories, cities]);

  const navigate = useCallback(
    (url: string) => {
      const currentUrl = `${pathname}${searchParams.size > 0 ? `?${searchParams}` : ""}`;
      if (url === currentUrl) return;
      window.history.pushState(null, "", url);
    },
    [pathname, searchParams]
  );

  const filterStats = useMemo(
    () =>
      visibleData.filter_stats
        ? { ...visibleData.filter_stats, cities }
        : { languages: [], categories: [], experience: [], cities },
    [visibleData.filter_stats, cities]
  );

  return (
    <>
      <MobileFilterBar
        filterStats={filterStats}
        totalCount={visibleData.count}
        taxonomyCategories={categories}
        onNavigate={navigate}
        isLoading={isResultsLoading}
      />

      <ActiveFiltersChips
        categoryLabels={categoryLabels}
        cities={cities}
        taxonomyCategories={categories}
        onNavigate={navigate}
        isLoading={isResultsLoading}
      />

      <section className="md:px-2 md:pt-0 md:pb-12">
        <div className="flex flex-col lg:flex-row lg:gap-6">
          <FilterSidebar
            filterStats={filterStats}
            categories={categories}
            onNavigate={navigate}
            isLoading={isResultsLoading}
          />

          <div className="w-full lg:flex-[1_1_auto] lg:min-w-0 flex flex-col">
            <TopBar
              title=""
              resultCount={visibleData.count}
              currentSort={currentParams.sort}
              city={currentPathState.city}
              categories={categories}
              cities={cities}
              onNavigate={navigate}
              isLoading={isResultsLoading}
            />

            {visibleData.count > 0 ? Children.toArray(topCityCarousel) : null}

            {error ? (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                Die Ergebnisse konnten nicht geladen werden. Bitte versuchen Sie es erneut.
                <button
                  type="button"
                  onClick={() => void mutate()}
                  className="ml-3 font-semibold underline underline-offset-2"
                >
                  Erneut versuchen
                </button>
              </div>
            ) : isResultsLoading ? (
              <LawyerListSkeleton count={LIST_PAGE_SIZE} />
            ) : (
              <>
                <LawyerResults lawyers={visibleData.results} />
                <Pagination
                  total={visibleData.count}
                  pathname={pathname}
                  searchParams={searchParams}
                  onNavigate={navigate}
                />
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
