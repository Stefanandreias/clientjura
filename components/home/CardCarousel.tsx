// components/home/CardCarousel.tsx
import { getPublicLawyersRSC } from "@/lib/services/lawyers";
import { processLawyersForCarousel } from "@/lib/services/lawyers/utilis";
import LawyerCarouselClient from "./LawyerCarouselClient";

/**
 * Server Component care face fetch la API și procesează datele
 * - Implementează SEO JSON-LD ItemList
 * - Gating logic pentru a preveni randarea secțiunilor goale
 */
export default async function CardCarousel() {
  try {
    const response = await getPublicLawyersRSC({
      page_size: 18,
    });

    if (!response?.results?.length) {
      return null;
    }

    const lawyers = processLawyersForCarousel(response.results);

    // SEO: Structured Data (JSON-LD)
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Empfohlene Rechtsanwälte in Österreich",
      "description": "Eine Auswahl an hochqualifizierten und verifizierten Rechtsanwälten für Ihre rechtlichen Anliegen.",
      "itemListElement": lawyers.map((lawyer, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "Person",
          "name": lawyer.name,
          "url": `https://www.juravia.at${lawyer.href}`,
          "image": lawyer.imageUrl || ""
        }
      })),
    };

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <LawyerCarouselClient lawyers={lawyers} />
      </>
    );
  } catch (error) {
    console.error("[CardCarousel] Failed to fetch lawyers:", error);
    return null;
  }
}