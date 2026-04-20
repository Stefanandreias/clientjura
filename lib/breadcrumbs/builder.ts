// lib/breadcrumbs/builder.ts
// ✅ STEP 2: Logica de construire breadcrumbs

import type { BreadcrumbItem, BreadcrumbParams } from './types';

export function buildBreadcrumbs(params: BreadcrumbParams): BreadcrumbItem[] {
  const crumbs: BreadcrumbItem[] = [];

  // 1. Acasă (mereu primul)
  crumbs.push({
    label: 'Pagina principală',
    href: '/',
  });

  // 2. Avocați (mereu al doilea)
  crumbs.push({
    label: 'Avocați',
    href: '/rechtsanwaelte',
  });

  // 3. Oraș (dacă există)
  if (params.city) {
    crumbs.push({
      label: params.city,
      href: `/rechtsanwaelte?city=${encodeURIComponent(params.city)}`,
    });
  }

  // 4. Categorie sau Subcategorie (dacă există)
  if (params.subcategoryId && params.subcategoryTitle) {
    // Subcategorie (current page - no link)
    const href = params.city
      ? `/rechtsanwaelte?city=${encodeURIComponent(params.city)}&subcategory_id=${params.subcategoryId}`
      : `/rechtsanwaelte?subcategory_id=${params.subcategoryId}`;
    
    crumbs.push({
      label: params.subcategoryTitle,
      href: undefined, // Current page
    });
  } else if (params.categoryId && params.categoryTitle) {
    // Categorie (current page - no link)
    const href = params.city
      ? `/rechtsanwaelte?city=${encodeURIComponent(params.city)}&category_id=${params.categoryId}`
      : `/rechtsanwaelte?category_id=${params.categoryId}`;
    
    crumbs.push({
      label: params.categoryTitle,
      href: undefined, // Current page
    });
  }

  return crumbs;
}
