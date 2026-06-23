// lib/breadcrumbs/types.ts

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export type BreadcrumbParams = {
  city?: string;
  categoryId?: string;
  categoryTitle?: string;
  categorySlug?: string;
  subcategoryId?: string;
  subcategoryTitle?: string;
  subcategorySlug?: string;
};