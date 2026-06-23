// components/home/PromoTop.tsx
import { getTopGlobalLawyersRSC } from "@/lib/services/lawyers";
import { processLawyersForCarousel } from "@/lib/services/lawyers/utilis";
import PromoTopClient from "./PromoTopClient";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://juravia.at";

type PromoTopProps = {
  limit?: number;
  nMin?: number;
  windowDays?: number;
  minResultsToShow?: number;
};

export default async function PromoTop({
  limit = 10,
  nMin = 3,
  windowDays = 90,
  minResultsToShow = 1,
}: PromoTopProps) {
  try {
    const data = await getTopGlobalLawyersRSC({
      limit,
      n_min: nMin,
      window_days: windowDays,
    });

    // Backend-ul returnează acum carduri publice complete, în ordinea de ranking.
    // Folosim exact același mapper ca lista publică / caruselul de avocați noi —
    // toate câmpurile reale, fără valori falsificate. Maxim 10 carduri.
    // Guard: ignorăm rândurile fără business_name (ex: răspuns vechi/malformat)
    // ca un singur rând invalid să nu pice toată secțiunea.
    const rawResults = (data.results ?? []).filter(
      (r) =>
        typeof r?.business_name === "string" && r.business_name.trim().length > 0
    );

    const lawyers = processLawyersForCarousel(rawResults)
      .filter((l) => l.name && l.href && l.id)
      .slice(0, 10);

    if (lawyers.length === 0 || lawyers.length < minResultsToShow) {
      return null;
    }

    // SEO: ItemList JSON-LD cu linkuri reale + aggregateRating real (carusel review-based).
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Top-bewertete Rechtsanwälte in Österreich",
      description:
        "Die am besten bewerteten Anwälte auf Juravia basierend auf verifizierten Mandantenbewertungen.",
      numberOfItems: lawyers.length,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      itemListElement: lawyers.map((lawyer, index) => {
        const ratingValue =
          lawyer.avg_rating != null ? Number(lawyer.avg_rating) : null;
        const reviewCount = lawyer.reviews_count ?? 0;
        const hasValidRating =
          ratingValue !== null &&
          Number.isFinite(ratingValue) &&
          reviewCount > 0;

        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "LegalService",
            name: lawyer.name,
            url: `${SITE_URL}${lawyer.href}`,
            ...(lawyer.imageUrl && !lawyer.imageUrl.startsWith("/")
              ? { image: lawyer.imageUrl }
              : {}),
            areaServed: { "@type": "Country", name: "Österreich" },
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
        <PromoTopClient
          lawyers={lawyers}
          platformAvgRating={data.platform_avg_rating}
          totalReviews={data.total_reviews}
        />
      </>
    );
  } catch (error) {
    console.error("PromoTop Error:", error);
    return null;
  }
}
