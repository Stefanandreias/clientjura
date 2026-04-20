// components/home/CategoriesSection.tsx
import { getPublicTaxonomyRSC } from '@/lib/services/lawyers/taxonomy.ssr'
import CategoryList from "./CategoryList";

/**
 * Server Component pentru Categories Section
 * - Fetch taxonomy cu ISR cache (24h)
 * - SEO: Heading + Structured Data optimizat
 * - Pass primele 9 categorii către Client Component
 */
export default async function CategoriesSection() {
  // Fetch taxonomy cu cache 24h
  const taxonomy = await getPublicTaxonomyRSC({ revalidate: 86400 });

  // Luăm primele 9 categorii (suficient pentru Home)
  const topCategories = taxonomy.categories.slice(0, 9);

  // Structured Data pentru SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Rechtsgebiet wählen",
    "description": "Auf der Juravia-Plattform verfügbare Rechtskategorien", // Nume corectat pentru Austria
    "itemListElement": topCategories.map((category, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": category.title,
      // Fallback pe ID în caz că slug-ul lipsește temporar din BD
      "url": `https://www.juravia.at/rechtsanwaelte?category=${category.slug || category.id}`,
    })),
  };

  return (
    <section className="hidden lg:block w-full bg-white py-6 md:py-8">
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Container - UI lăsat exact ca în original */}
      <div className="mx-auto max-w-480 px-4">
        {/* SEO Heading */}
        <div className="mb-4 md:mb-6">
          <h2 className="text-xl md:text-xl font-bold text-text-primary">
            Rechtsgebiet wählen
          </h2>
          <p className="text-text-primary text-sm">
            Finden Sie den passenden Anwalt für Ihre rechtlichen Anliegen
          </p>
        </div>

        {/* Client Component cu categorii */}
        <CategoryList categories={topCategories} />
      </div>
    </section>
  );
}