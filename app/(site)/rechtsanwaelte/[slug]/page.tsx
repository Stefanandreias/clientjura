// app/(site)/rechtsanwaelte/[slug]/page.tsx
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Inter } from "next/font/google";
import ProfilHeader from "../components/profile/ProfilHeader";
import { AboutSection } from "../components/profile/AboutSection";
import ServicesFeesSection from "../components/profile/ServicesFeesSection";
import { ReviewsSection } from "../components/profile/ReviewSection";
import { getPublicLawyerProfileBySlugRSC } from "@/lib/services/lawyers/lawyers.ssr";
import type { PublicLawyerProfile } from "@/lib/services/lawyers/types";
import CertificatesSection from "../components/profile/CertificatesSection";
import BookingWidget from "../components/profile/BookingWidget";
import MobileBookingSheetWrapper from "../components/profile/MobileBookingSheetWrapper";
import { ViewTracker } from "../components/ViewTracker";
import PublicProfileTracker from "@/components/global/PublicProfileTracker";
import { getPublicReviews } from "@/lib/review";
import type { ReviewPublicItem } from "@/lib/review";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

// ============================================
// HELPER: Extract city from address
// ============================================
function extractCityFromAddress(address: string | null): string | null {
  if (!address) return null;
  const parts = address.split(",").map((p) => p.trim());
  return parts.length > 1 ? parts[parts.length - 1] : null;
}

// ============================================
// HELPER: Parse tags string into array
// ============================================
function parseAllTags(lawyer: PublicLawyerProfile): string[] {
  const tags = lawyer.service_categories
    .flatMap((cat) => cat.services)
    .filter((service) => service.is_active)
    .flatMap((service) =>
      service.tags ? service.tags.split(",").map((t: string) => t.trim()) : []
    )
    .filter((tag: string, index: number, self: string[]) => tag && self.indexOf(tag) === index);

  return tags;
}

// ============================================
// HELPER: Generate SEO Title (50-60 chars)
// ============================================
function generateSeoTitle(lawyer: PublicLawyerProfile, city: string | null): string {
  const mainCategory = lawyer.categories[0]?.title || null;
  const name = lawyer.business_name;

  if (mainCategory && city) {
    const title = `${name} - Anwalt ${mainCategory} ${city}`;
    if (title.length <= 55) return `${title} | Enact`;
    return `Anwalt ${mainCategory} ${city} - ${name}`.slice(0, 55) + " | Enact";
  }

  if (city) {
    return `${name} - Anwalt in ${city} | Enact`;
  }

  if (mainCategory) {
    return `${name} - Anwalt ${mainCategory} | Enact`;
  }

  return `${name} - Anwalt | Enact`;
}

// ============================================
// HELPER: Generate SEO Description (150-160 chars)
// ============================================
function generateSeoDescription(lawyer: PublicLawyerProfile, city: string | null): string {
  const name = lawyer.business_name;
  const categories = lawyer.categories.slice(0, 2).map((c) => c.title.toLowerCase());
  const tags = parseAllTags(lawyer).slice(0, 3);
  const years = lawyer.years_of_experience;
  const isVerified = lawyer.kyc_status === "verified" || lawyer.legal_verified;
  const hasOnline = lawyer.has_services;

  if (lawyer.bio && lawyer.bio.length > 50) {
    const shortBio = lawyer.bio.slice(0, 100).trim();
    const cta = isVerified ? " ✓ Verifiziert. Buchen Sie eine Beratung!" : " Beratung buchen!";
    return shortBio + (lawyer.bio.length > 100 ? "..." : "") + cta;
  }

  let desc = `Anwalt ${name}`;

  if (categories.length > 0 || tags.length > 0) {
    const specializations = [...categories, ...tags].slice(0, 4).join(", ");
    desc += ` - spezialisiert auf ${specializations}`;
  }

  if (city) {
    desc += ` in ${city}`;
  }

  if (years) {
    desc += `. ${years} Jahre Erfahrung`;
  }

  const signals: string[] = [];
  if (isVerified) signals.push("Verifiziert");
  if (hasOnline) signals.push("Online-Beratung");

  if (signals.length > 0) {
    desc += `. ✓ ${signals.join(" ✓ ")}`;
  }

  desc += ". Jetzt buchen!";

  if (desc.length > 160) {
    desc = desc.slice(0, 157) + "...";
  }

  return desc;
}

// ============================================
// HELPER: Generate Romanian Keywords
// ============================================
function generateSeoKeywords(lawyer: PublicLawyerProfile, city: string | null): string[] {
  const allTags = parseAllTags(lawyer);

  const keywords = [
    "anwalt",
    city ? `anwalt ${city.toLowerCase()}` : null,
    lawyer.business_name,
    lawyer.business_name.toLowerCase(),
    ...lawyer.categories.map((c) => c.title.toLowerCase()),
    ...lawyer.categories.map((c) => `anwalt ${c.title.toLowerCase()}`),
    ...lawyer.categories.map((c) =>
      city ? `anwalt ${c.title.toLowerCase()} ${city.toLowerCase()}` : null
    ),
    ...allTags.map((t) => t.toLowerCase()),
    ...allTags.map((t) => `anwalt ${t.toLowerCase()}`),
    "rechtsberatung",
    "juristische dienstleistungen",
    "online anwalt",
    "anwalt termin",
    city ? `anwaltskanzlei ${city.toLowerCase()}` : null,
    lawyer.bar_association?.toLowerCase(),
  ].filter(Boolean) as string[];

  return [...new Set(keywords)];
}

// ============================================
// HELPER: Generate JSON-LD Schema
// ============================================
function generateLawyerJsonLd(lawyer: PublicLawyerProfile, slug: string) {
  const city = extractCityFromAddress(lawyer.address);
  const categories = lawyer.categories.map((c) => c.title).join(", ");
  const allTags = parseAllTags(lawyer);

  return {
    "@context": "https://schema.org",
    "@type": "LegalService",
    "@id": `https://juravia.at/rechtsanwaelte/${slug}`,
    name: lawyer.business_name,
    description:
      lawyer.bio || `${lawyer.business_name} - Anwalt spezialisiert auf ${categories}`,
    image: lawyer.avatar_url,
    url: `https://juravia.at/rechtsanwaelte/${slug}`,
    telephone: lawyer.whatsapp || undefined,
    address: lawyer.address
      ? {
          "@type": "PostalAddress",
          streetAddress: lawyer.address,
          addressLocality: city,
          addressCountry: "RO",
        }
      : undefined,
    priceRange: lawyer.price_from ? `ab ${lawyer.price_from} EUR` : undefined,
    sameAs: [
      lawyer.website,
      lawyer.facebook,
      lawyer.instagram,
      lawyer.youtube,
      lawyer.twitter,
    ].filter(Boolean),
    areaServed: {
      "@type": "Country",
      name: "Austria",
    },
    hasOfferCatalog: lawyer.has_services
      ? {
          "@type": "OfferCatalog",
          name: "Juristische Dienstleistungen",
          itemListElement: lawyer.service_categories.flatMap((cat) =>
            cat.services
              .filter((service) => service.is_active)
              .map((service) => ({
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: service.name,
                  description: service.description || undefined,
                  keywords: service.tags || undefined,
                },
                price: service.price,
                priceCurrency: "EUR",
              }))
          ),
        }
      : undefined,
    knowsAbout: [...lawyer.categories.map((c) => c.title), ...allTags],
    keywords:
      allTags.length > 0
        ? [...lawyer.categories.map((c) => c.title), ...allTags].join(", ")
        : undefined,
    knowsLanguage: lawyer.languages.map((l) => l.name),
    memberOf: lawyer.bar_association
      ? {
          "@type": "Organization",
          name: lawyer.bar_association,
        }
      : undefined,
  };
}

// ============================================
// GENERATE METADATA (SEO)
// ============================================
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const SLUG_REGEX = /^[a-z0-9-]+$/;
  if (!SLUG_REGEX.test(slug)) {
    return {
      title: "Anwalt nicht gefunden | juravia.at",
    };
  }

  try {
    const lawyer = await getPublicLawyerProfileBySlugRSC(slug);
    const city = extractCityFromAddress(lawyer.address);

    const title = generateSeoTitle(lawyer, city);
    const description = generateSeoDescription(lawyer, city);
    const keywords = generateSeoKeywords(lawyer, city);
    const ogImage = lawyer.avatar_url || "https://juravia.at/og-default.jpg";

    return {
      title,
      description,
      keywords,
      authors: [{ name: lawyer.business_name }],
      openGraph: {
        type: "profile",
        title,
        description,
        url: `https://juravia.at/rechtsanwaelte/${slug}`,
        siteName: "Juravia",
        locale: "de_AT",
        images: [
          {
            url: ogImage,
            width: 1200,
            height: 630,
            alt: `${lawyer.business_name} - Anwalt${city ? ` ${city}` : ""}`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [ogImage],
      },
      alternates: {
        canonical: `https://juravia.at/rechtsanwaelte/${slug}`,
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      },
    };
  } catch {
    return {
      title: "Anwalt nicht gefunden | Enact",
      robots: { index: false },
    };
  }
}

// ============================================
// PAGE COMPONENT
// ============================================
export default async function LawyerProfilePage({ params }: PageProps) {
  const { slug } = await params;

  const SLUG_REGEX = /^[a-z0-9-]+$/;
  if (!SLUG_REGEX.test(slug)) {
    notFound();
  }

  let lawyer: PublicLawyerProfile;
  let reviews: ReviewPublicItem[] = [];

  try {
    // Fetch paralel: profil + recenzii în același timp
    [lawyer, reviews] = await Promise.all([
      getPublicLawyerProfileBySlugRSC(slug),
      getPublicReviews({ lawyer_slug: slug }).catch(() => []), // recenziile nu blochează pagina
    ]);
  } catch (error) {
    console.error(`[LawyerProfilePage] Failed to fetch lawyer: ${slug}`, error);
    notFound();
  }

  const jsonLd = generateLawyerJsonLd(lawyer, slug);

  return (
    <>
      <PublicProfileTracker vendorSlug={slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div
        className={`max-w-7xl mx-auto p-4 md:py-20 md:px-14 text-[#222222] ${inter.className}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[70fr_25fr] gap-6 lg:gap-16 relative items-start">
          <div className="space-y-10">
            <ProfilHeader
              lawyer_id={lawyer.lawyer_id}
              slug={lawyer.slug || slug}
              business_name={lawyer.business_name}
              avatar_url={lawyer.avatar_url}
              address={lawyer.address}
              website={lawyer.website}
              whatsapp={lawyer.whatsapp}
              phone={lawyer.phone}
              years_of_experience={lawyer.years_of_experience}
              kyc_status={lawyer.kyc_status}
              legal_verified={lawyer.legal_verified}
              categories={lawyer.categories}
              languages={lawyer.languages}
              bar_association={lawyer.bar_association}
            />
            <ViewTracker lawyerId={lawyer.lawyer_id} />
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-text-primary">Über mich</h2>
              <AboutSection bio={lawyer.bio} />
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-bold text-text-primary">
                Juristische Dienstleistungen
              </h2>
              <ServicesFeesSection serviceCategories={lawyer.service_categories} />
            </div>
            <div className="space-y-4">
              <CertificatesSection certificates={lawyer.certificates} />
            </div>

            {/* ReviewsSection primește date reale server-side + lawyer_id pentru form */}
            <div className="space-y-4 pb-40">
              <h2 className="text-xl font-bold text-text-primary">Bewertungen</h2>
              <ReviewsSection
                reviews={reviews}
                lawyerId={lawyer.lawyer_id}
              />
            </div>
          </div>

          <div className="hidden lg:block relative h-full">
            <BookingWidget lawyerId={lawyer.lawyer_id} />

            <div className="mt-6 flex justify-center">
              <button className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-600 hover:underline transition-colors">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z"
                    clipRule="evenodd"
                  />
                </svg>
                Dieses Profil melden
              </button>
            </div>
          </div>
        </div>
        <MobileBookingSheetWrapper lawyer={lawyer} />
      </div>
    </>
  );
}
