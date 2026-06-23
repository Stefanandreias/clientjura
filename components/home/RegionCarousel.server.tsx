// components/home/RegionCarousel.server.tsx
//
// Sektion „Rechtsanwälte nach Bundesland“. Holt dynamische SEO/Count-Daten vom
// Backend (`/api/public/locations/regions-seo/`) und rendert die bereits
// freigegebene UI unverändert. SVGs liegen unter public/assets/regions/.

import { getRegionsSeoRSC } from "@/lib/services/locations/locations.ssr";
import RegionCarouselClient, {
  type RegionCardData,
} from "./RegionCarousel.client";

// Statischer Fallback: feste Reihenfolge der 9 Bundesländer. Wird nur verwendet,
// wenn der Backend-Call fehlschlägt, damit die Startseite nie bricht.
const FALLBACK_REGIONS: { name: string; slug: string }[] = [
  { name: "Wien", slug: "wien" },
  { name: "Niederösterreich", slug: "niederoesterreich" },
  { name: "Oberösterreich", slug: "oberoesterreich" },
  { name: "Steiermark", slug: "steiermark" },
  { name: "Salzburg", slug: "salzburg" },
  { name: "Tirol", slug: "tirol" },
  { name: "Kärnten", slug: "kaernten" },
  { name: "Vorarlberg", slug: "vorarlberg" },
  { name: "Burgenland", slug: "burgenland" },
];

/** count → Untertitel-Text laut Vorgabe. */
function subtitleForCount(count: number): string {
  if (count === 1) return "1 Rechtsanwalt";
  if (count > 1) return `${count} Rechtsanwälte`;
  return "Bald verfügbar";
}

async function getRegionCards(): Promise<RegionCardData[]> {
  try {
    const regions = await getRegionsSeoRSC();
    if (Array.isArray(regions) && regions.length > 0) {
      return regions.map((r) => ({
        name: r.name,
        slug: r.slug,
        image: `/assets/regions/${r.slug}.svg`,
        href: r.canonical_path || `/rechtsanwaelte/region/${r.slug}`,
        subtitle: subtitleForCount(r.lawyer_count ?? 0),
        isActive: Boolean(r.is_active),
      }));
    }
  } catch {
    // fall through to static fallback
  }

  // Fallback: alle 9 Karten mit statischen Bildern + „Bald verfügbar“.
  return FALLBACK_REGIONS.map((r) => ({
    name: r.name,
    slug: r.slug,
    image: `/assets/regions/${r.slug}.svg`,
    href: `/rechtsanwaelte/region/${r.slug}`,
    subtitle: "Bald verfügbar",
    isActive: true,
  }));
}

export default async function RegionCarousel() {
  const regions = await getRegionCards();

  return (
    <section
      className="w-full bg-white py-6 md:py-8"
      aria-labelledby="regions-heading"
    >
      <div className="mx-auto md:px-4 w-full">
        <header className="mb-4 md:mb-6 px-4 md:px-0">
          <h2
            id="regions-heading"
            className="text-xl md:text-xl font-bold text-text-primary"
          >
            Rechtsanwälte nach Bundesland
          </h2>
          <p className="text-text-secondary text-sm mt-0.5">
            Wählen Sie ein Bundesland und finden Sie Kanzleien in Ihrer Region.
          </p>
        </header>

        <RegionCarouselClient regions={regions} />
      </div>
    </section>
  );
}
