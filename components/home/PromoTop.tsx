// components/home/PromoTop.tsx
import { getTopGlobalLawyersRSC } from "@/lib/services/lawyers";
import PromoTopClient, {
  type CarouselItem,
  type PromoCard,
  type LawyerCard,
} from "./PromoTopClient";

// Promo-urile (Ads)
const PROMO_1: PromoCard = {
  type: "promo",
  id: "promo-1",
  ctaHref: "#",
};

const PROMO_2: PromoCard = {
  type: "promo",
  id: "promo-2",
  ctaHref: "#",
};

function buildItems(lawyers: LawyerCard[]): CarouselItem[] {
  const first = lawyers.slice(0, 5);
  const rest = lawyers.slice(5);

  const items: CarouselItem[] = [PROMO_1, ...first];
  if (rest.length > 0 || lawyers.length >= 5) {
    items.push(PROMO_2, ...rest);
  }
  return items;
}

type PromoTopProps = {
  viewAllHref?: string;
  viewAllLabel?: string;
  limit?: number;
  nMin?: number;
  windowDays?: number;
  minResultsToShow?: number;
};

export default async function PromoTop({
  viewAllHref = "/rechtsanwaelte",
  viewAllLabel = "Alle anzeigen",
  limit = 12,
  nMin = 3,
  windowDays = 30,
  minResultsToShow = 1,
}: PromoTopProps) {
  try {
    const data = await getTopGlobalLawyersRSC({
      limit,
      n_min: nMin,
      window_days: windowDays,
    });

    const lawyers: LawyerCard[] = data.results.map((r, idx) => ({
      type: "lawyer",
      id: r.lawyer_id,
      name: r.lawyer_business_name,
      imageUrl: r.lawyer_avatar_url,
      href: `/rechtsanwaelte/${r.lawyer_slug}/`,
      priority: idx < 4,
    }));

    if (lawyers.length === 0 || lawyers.length < minResultsToShow) {
      return null;
    }

    // SEO: Structured Data (JSON-LD) - ItemList
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Top-bewertete Rechtsanwälte in Österreich",
      "description": `Die am besten bewerteten Anwälte auf Juravia basierend auf verifizierten Kundenbewertungen der letzten ${windowDays} Tage.`,
      "itemListElement": lawyers.map((lawyer, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "Person", // Sau "ProfessionalService"
          "name": lawyer.name,
          "url": `https://www.juravia.at${lawyer.href}`,
          "image": lawyer.imageUrl || ""
        }
      })),
    };

    const items = buildItems(lawyers);

    return (
      <>
        {/* Injectăm Schema.org JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <PromoTopClient
          items={items}
          viewAllHref={viewAllHref}
          viewAllLabel={viewAllLabel}
          platformAvgRating={data.platform_avg_rating}
          totalReviews={data.total_reviews}
          windowDays={windowDays}
        />
      </>
    );
  } catch (error) {
    console.error("PromoTop Error:", error);
    return null;
  }
}