// lib/breadcrumbs/builder.ts
// ✅ Builds breadcrumb items with SEO-friendly path-based URLs.

import type { BreadcrumbItem, BreadcrumbParams } from "./types";
import { buildListUrl } from "@/lib/url/build-list-url";

export function buildBreadcrumbs(params: BreadcrumbParams): BreadcrumbItem[] {
  const crumbs: BreadcrumbItem[] = [];

  // 1. Startseite
  crumbs.push({
    label: "Startseite",
    href: "/",
  });

  // 2. Anwälte (root list)
  crumbs.push({
    label: "Anwälte",
    href: "/rechtsanwaelte",
  });

  // 3. City (clickable when more crumbs follow)
  if (params.city) {
    const hasMoreCrumbs = !!(
      (params.categoryId && params.categoryTitle) ||
      (params.subcategoryId && params.subcategoryTitle)
    );

    crumbs.push({
      label: params.city,
      // ✅ Path-based URL: /rechtsanwaelte/wien
      // No href if it's the last crumb (current page)
      href: hasMoreCrumbs
        ? buildListUrl({ city: params.city })
        : undefined,
    });
  }

  // 4. Category — clickable if subcategory follows
  if (params.categoryId && params.categoryTitle) {
    const hasSubcategory = !!(params.subcategoryId && params.subcategoryTitle);

    crumbs.push({
      label: params.categoryTitle,
      href: hasSubcategory
        ? buildListUrl({
            city: params.city,
            categorySlug: params.categorySlug,
          })
        : undefined, // Current page when no subcategory
    });
  }

  // 5. Subcategory (always current page — no href)
  if (params.subcategoryId && params.subcategoryTitle) {
    crumbs.push({
      label: params.subcategoryTitle,
      href: undefined,
    });
  }

  return crumbs;
}