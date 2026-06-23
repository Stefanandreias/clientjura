// components/home/CardCarousel.tsx
import { getNewLawyersRSC } from "@/lib/services/lawyers";
import type { NewLawyersMode } from "@/lib/services/lawyers";
import { processLawyersForCarousel } from "@/lib/services/lawyers/utilis";
import LawyerCarouselClient from "./LawyerCarouselClient";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://juravia.at";

/** Titlu + subtitlu în funcție de modul returnat de backend. */
const CAROUSEL_COPY: Record<NewLawyersMode, { title: string; subtitle: string }> = {
  new_lawyers: {
    title: "Neue Rechtsanwälte auf Juravia",
    subtitle: "Entdecken Sie neu veröffentlichte Anwaltsprofile in Österreich.",
  },
  discovery: {
    title: "Rechtsanwälte auf Juravia entdecken",
    subtitle: "Durchsuchen Sie veröffentlichte Anwaltsprofile in Österreich.",
  },
};

/**
 * Server Component — fetches recommended lawyers and renders the carousel.
 *
 * SEO Strategy 2026:
 * - Schema.org `LegalService` (not generic `Person`) — Google's preferred type for lawyers
 * - Includes `aggregateRating` per lawyer for SERP star snippets
 * - `numberOfItems` for rich list snippets
 * - Absolute URLs with env-based domain
 * - Filters out lawyers with missing data (avoids broken structured data)
 */
export default async function CardCarousel() {
  try {
    const response = await getNewLawyersRSC();

    if (!response?.results?.length) {
      return null;
    }

    const { title, subtitle } = CAROUSEL_COPY[response.mode] ?? CAROUSEL_COPY.discovery;

    const lawyers = processLawyersForCarousel(response.results);

    // ✅ Filter for SEO: only lawyers with valid name + href
    const validLawyers = lawyers.filter(
      (l) => l.name && l.href && l.id
    );

    if (!validLawyers.length) {
      return null;
    }

    // ✅ Schema.org JSON-LD: ItemList with LegalService entries
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${SITE_URL}/#recommended-lawyers`,
      name: title,
      description: subtitle,
      numberOfItems: validLawyers.length,
      itemListOrder: "https://schema.org/ItemListUnordered",
      itemListElement: validLawyers.map((lawyer, index) => {
        const lawyerUrl = `${SITE_URL}${lawyer.href}`;
        const ratingValue =
          lawyer.avg_rating != null ? Number(lawyer.avg_rating) : null;
        const reviewCount = lawyer.reviews_count ?? 0;
        const hasValidRating =
          ratingValue !== null && Number.isFinite(ratingValue) && reviewCount > 0;

        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "LegalService",
            "@id": lawyerUrl,
            name: lawyer.name,
            url: lawyerUrl,
            image: lawyer.imageUrl || undefined,
            address: lawyer.address
              ? {
                  "@type": "PostalAddress",
                  streetAddress: lawyer.address,
                  addressCountry: "AT",
                }
              : undefined,
            areaServed: { "@type": "Country", name: "Österreich" },
            priceRange: lawyer.price ? `ab ${lawyer.price} EUR` : undefined,
            ...(hasValidRating
              ? {
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: (ratingValue as number).toFixed(1),
                    reviewCount,
                    bestRating: "5",
                    worstRating: "1",
                  },
                }
              : {}),
          },
        };
      }),
    };

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <LawyerCarouselClient
          lawyers={validLawyers}
          title={title}
          subtitle={subtitle}
        />
      </>
    );
  } catch (error) {
    console.error("[CardCarousel] Failed to fetch lawyers:", error);
    return null;
  }
}