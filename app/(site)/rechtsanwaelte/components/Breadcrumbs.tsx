// components/Breadcrumbs.tsx
// ✅ STEP 3: Component UI cu Schema.org

import Link from 'next/link';
import type { BreadcrumbItem } from '@/lib/breadcrumbs/types';

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
};

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  // ✅ Generate Schema.org JSON-LD
  const schemaMarkup = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href && { item: `${process.env.NEXT_PUBLIC_SITE_URL || ''}${item.href}` }),
    })),
  };

  return (
    <>
      {/* ✅ Schema.org JSON-LD pentru SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
      />

      {/* ✅ Visual Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-4 p-2">
        <ol className="flex items-center gap-2 text-xs">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            return (
              <li key={index} className="flex items-center gap-2">
                {/* Separator (nu pentru primul item) */}
                {index > 0 && (
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                )}

                {/* Link sau Text */}
                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className="text-broadscrumbs hover:underline transition-colors"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-broadscrumbs font-medium">
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}