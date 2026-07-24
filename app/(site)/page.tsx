import { Metadata } from "next";
import SearchHomeServer from "@/components/global/SearchHome.server";
import CardCarousel from "@/components/home/CardCarousel";
import CategoriesSection from "@/components/home/CategoriesSection";
import RegionCarousel from "@/components/home/RegionCarousel.server";
import BlogSection from '@/components/home/BlogSection';
import PromoTop from "@/components/home/PromoTop";
import JuraviaAssistant from "@/components/home/JuraviaAssistant";

export const metadata: Metadata = {
  title: "Rechtsanwalt finden in Österreich | Anwaltsbewertungen | Juravia",
  description: "Finde den passenden Rechtsanwalt in Österreich. Vergleiche echte Anwaltsbewertungen für Wien, Graz, Linz und mehr. Jetzt kompetente Rechtsberatung finden.",
  alternates: {
    canonical: "https://www.juravia.at",
  },
  openGraph: {
    title: "Rechtsanwalt finden in Österreich | Juravia",
    description: "Finde den passenden Rechtsanwalt in Österreich basierend auf echten Klientenbewertungen.",
    url: "https://www.juravia.at",
    siteName: "Juravia",
    locale: "de_AT",
    type: "website",
  },
};

export default function Home() {
  // Schema.org pentru Brand și Funcția de Căutare
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.juravia.at/#website",
        "name": "Juravia",
        "url": "https://www.juravia.at/",
        "potentialAction": {
          "@type": "SearchAction",
          "target": {
            "@type": "EntryPoint",
            "urlTemplate": "https://www.juravia.at/rechtsanwaelte?q={search_term_string}"
          },
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "Organization",
        "@id": "https://www.juravia.at/#organization",
        "name": "Juravia",
        "url": "https://www.juravia.at",
        "logo": "https://res.cloudinary.com/dupds8kwc/image/upload/v1776069522/logo_xyfz6q.png",
        "contactPoint": {
          "@type": "ContactPoint",
          "contactType": "customer support",
          "availableLanguage": "German"
        }
      }
    ]
  };

  return (
    <div className="flex-col items-center justify-center bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <SearchHomeServer />
      <main className="flex w-full mx-auto max-w-350 flex-col items-center justify-between pb-10 bg-rect md:bg-white sm:items-start">
        <CategoriesSection />
        <PromoTop minResultsToShow={0} />
        <RegionCarousel />
        <CardCarousel />
        <BlogSection />
      </main>
      <JuraviaAssistant />
    </div>
  );
}
