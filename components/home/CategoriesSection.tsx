// components/home/CategoriesSection.tsx
import { getPublicTaxonomyRSC } from "@/lib/services/lawyers/taxonomy.ssr";
import { buildListUrl } from "@/lib/url/build-list-url";
import CategoryList from "./CategoryList";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://juravia.at";

/**
 * Server Component for Categories Section (Home Page).
 *
 * SEO Strategy 2026:
 * - Path-based URLs (/rechtsanwaelte/arbeitsrecht/) — indexable
 * - Skips categories without valid slug (no UUID fallback in URLs!)
 * - Full ItemList JSON-LD covering ALL valid categories (not just visible 9)
 * - Intent-driven H2 with primary keyword
 * - 24h ISR cache (taxonomy doesn't change often)
 */
export default async function CategoriesSection() {
  const taxonomy = await getPublicTaxonomyRSC({ revalidate: 86400 });

  // ✅ Filter out categories without valid slug — never show UUID in URLs
  const validCategories = taxonomy.categories.filter(
    (cat) => cat.slug && typeof cat.slug === "string" && cat.slug.length > 0
  );

  // Visible cards (top 9 for home grid layout)
  const topCategories = validCategories.slice(0, 9);

  // ✅ JSON-LD includes ALL valid categories (not just visible ones)
  // Google uses this for category sitelinks even if not displayed
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/#categories`,
    name: "Rechtsgebiete – Anwalt nach Fachgebiet finden",
    description: `${validCategories.length} verfügbare Rechtsgebiete auf Juravia – geprüfte Anwälte in Österreich`,
    numberOfItems: validCategories.length,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    itemListElement: validCategories.map((category, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: category.title,
      url: `${SITE_URL}${buildListUrl({ categorySlug: category.slug! })}`,
    })),
  };

  return (
    <section
      className="hidden lg:block w-full bg-white py-6 md:py-8"
      aria-labelledby="categories-heading"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="mx-auto max-w-480 px-4">
        {/* ✅ SEO 2026: keyword-rich heading + supporting text */}
        <header className="mb-4 md:mb-6">
          <h2
            id="categories-heading"
            className="text-xl md:text-xl font-bold text-text-primary"
          >
            Anwalt nach Fachgebiet finden
          </h2>
          <p className="text-text-primary text-sm">
            Geprüfte Rechtsanwälte für jedes Rechtsgebiet in Österreich
          </p>
        </header>

        <CategoryList categories={topCategories} />
      </div>
    </section>
  );
}