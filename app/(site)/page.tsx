// app/(site)/page.tsx (EXEMPLU integrare)
import SearchHomeServer from "@/components/global/SearchHome.server";
import CardCarousel from "@/components/home/CardCarousel";
import CategoriesSection from "@/components/home/CategoriesSection";
import LawyersByCity from "@/components/home/LawyersByCity";
import BlogSection from '@/components/home/BlogSection';
import PromoTop from "@/components/home/PromoTop";

export default function Home() {
  return (
    <div className="flex-col items-center justify-center bg-white">
      <SearchHomeServer />
      <main className="flex w-full mx-auto max-w-350 flex-col items-center justify-between pb-10 bg-rect md:bg-white sm:items-start">
        
        <CategoriesSection />
        <PromoTop minResultsToShow={0} minTotalReviewsToShow={0} />
        <CardCarousel />
        <LawyersByCity />
        <BlogSection />
      </main>
    </div>
  );
}