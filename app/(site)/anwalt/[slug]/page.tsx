// app/(site)/anwalt/[slug]/page.tsx
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Inter } from "next/font/google";

// ✅ Imports updated: components stay in /rechtsanwaelte/components/
import ProfilHeader from "../../rechtsanwaelte/components/profile/ProfilHeader";
import { AboutSection } from "../../rechtsanwaelte/components/profile/AboutSection";
import ServicesFeesSection from "../../rechtsanwaelte/components/profile/ServicesFeesSection";
import { ReviewsSection } from "../../rechtsanwaelte/components/profile/ReviewSection";
import CertificatesSection from "../../rechtsanwaelte/components/profile/CertificatesSection";
import BookingWidget from "../../rechtsanwaelte/components/profile/BookingWidget";
import MobileBookingSheetWrapper from "../../rechtsanwaelte/components/profile/MobileBookingSheetWrapper";
import { ViewTracker } from "../../rechtsanwaelte/components/ViewTracker";

import { getPublicLawyerProfileBySlugRSC } from "@/lib/services/lawyers/lawyers.ssr";
import type { PublicLawyerProfile } from "@/lib/services/lawyers/types";
import PublicProfileTracker from "@/components/global/PublicProfileTracker";
import { getPublicReviews } from "@/lib/review";
import type { ReviewPublicItem } from "@/lib/review";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

// ✅ Centralized constants — single source of truth
const SITE_URL = "https://juravia.at";
const BRAND = "Juravia";
const PROFILE_PATH = "/anwalt"; // 🔄 Changed from /rechtsanwaelte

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
// HELPER: Strip "Anwalt"/"Rechtsanwalt" prefix from business_name
// Prevents duplication in titles like "Anwalt Anwalt Robert Stoica"
// ============================================
function cleanBusinessName(name: string): string {
  if (!name) return "";
  // Match: "Anwalt ", "Anwältin ", "Rechtsanwalt ", "Rechtsanwältin ", "RA " (case-insensitive)
  const prefixRegex = /^(rechtsanw[äa]lt(in)?|anw[äa]lt(in)?|ra)\s+/i;
  return name.replace(prefixRegex, "").trim();
}

// ============================================
// HELPER: Generate SEO Title (~50-60 chars)
// Format: "Anwalt {Name} in {City} • {Specialization} | Juravia"
// ============================================
function generateSeoTitle(lawyer: PublicLawyerProfile, city: string | null): string {
  const cleanName = cleanBusinessName(lawyer.business_name);
  const mainCategory = lawyer.categories[0]?.title || null;

  // Build progressively, drop pieces if title gets too long
  // Google truncates ~60 chars in SERPs
  const SOFT_LIMIT = 60;

  // Tier 1: Full format (ideal)
  // "Anwalt Robert Stoica in Wien • Arbeitsrecht | Juravia"
  if (cleanName && city && mainCategory) {
    const full = `Anwalt ${cleanName} in ${city} • ${mainCategory} | ${BRAND}`;
    if (full.length <= SOFT_LIMIT) return full;

    // Tier 2: Drop brand if too long
    const noBrand = `Anwalt ${cleanName} in ${city} • ${mainCategory}`;
    if (noBrand.length <= SOFT_LIMIT) return noBrand;

    // Tier 3: Drop specialization
    return `Anwalt ${cleanName} in ${city} | ${BRAND}`;
  }

  // Tier 4: City but no category
  if (cleanName && city) {
    return `Anwalt ${cleanName} in ${city} | ${BRAND}`;
  }

  // Tier 5: Category but no city
  if (cleanName && mainCategory) {
    return `Anwalt ${cleanName} • ${mainCategory} | ${BRAND}`;
  }

  // Tier 6: Name only (fallback)
  return `Anwalt ${cleanName} | ${BRAND}`;
}

// ============================================
// HELPER: Generate SEO Description (150-160 chars)
// ✅ Predictable template — does NOT use lawyer.bio (user content varies wildly)
// ============================================
function generateSeoDescription(lawyer: PublicLawyerProfile, city: string | null): string {
  const cleanName = cleanBusinessName(lawyer.business_name);
  const categories = lawyer.categories.slice(0, 3).map((c) => c.title);
  const isVerified = lawyer.kyc_status === "verified" || lawyer.legal_verified;
  const hasOnline = lawyer.has_services;

  // Opening: clear CTA + lawyer name + location
  let desc = city
    ? `Termin bei Anwalt ${cleanName} in ${city} buchen.`
    : `Termin bei Anwalt ${cleanName} buchen.`;

  // Specializations
  if (categories.length > 0) {
    desc += ` Spezialisiert auf ${categories.join(", ")}.`;
  }

  // Trust signals at end
  const signals: string[] = [];
  if (isVerified) signals.push("Verifiziert");
  if (hasOnline) signals.push("Online-Beratung");

  if (signals.length > 0) {
    desc += ` ✓ ${signals.join(" ✓ ")}`;
  }

  // Smart truncation at sentence boundary (160 char hard limit)
  if (desc.length > 160) {
    const truncated = desc.slice(0, 157);
    const lastSentence = truncated.lastIndexOf(".");
    desc = lastSentence > 100 ? truncated.slice(0, lastSentence + 1) : truncated + "...";
  }

  return desc;
}

// ============================================
// HELPER: Generate JSON-LD Schema (LegalService)
// ============================================
function generateLawyerJsonLd(lawyer: PublicLawyerProfile, slug: string) {
  const city = extractCityFromAddress(lawyer.address);
  const categories = lawyer.categories.map((c) => c.title).join(", ");
  const allTags = parseAllTags(lawyer);
  const profileUrl = `${SITE_URL}${PROFILE_PATH}/${slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "LegalService",
    "@id": profileUrl,
    name: lawyer.business_name,
    description:
      lawyer.bio || `${lawyer.business_name} - Anwalt spezialisiert auf ${categories}`,
    image: lawyer.avatar_url,
    url: profileUrl,
    telephone: lawyer.whatsapp || undefined,
    address: lawyer.address
      ? {
          "@type": "PostalAddress",
          streetAddress: lawyer.address,
          addressLocality: city,
          addressCountry: "AT", // ✅ Fixed: was "RO"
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
      title: `Anwalt nicht gefunden | ${BRAND}`,
    };
  }

  try {
    const lawyer = await getPublicLawyerProfileBySlugRSC(slug);
    const city = extractCityFromAddress(lawyer.address);

    const title = generateSeoTitle(lawyer, city);
    const description = generateSeoDescription(lawyer, city);
    const ogImage = lawyer.avatar_url || `${SITE_URL}/og-default.jpg`;
    const profileUrl = `${SITE_URL}${PROFILE_PATH}/${slug}`;

    return {
      metadataBase: new URL(SITE_URL),
      title,
      description,
      authors: [{ name: lawyer.business_name }],
      openGraph: {
        type: "profile",
        title,
        description,
        url: profileUrl,
        siteName: BRAND,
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
        canonical: profileUrl,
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
      title: `Anwalt nicht gefunden | ${BRAND}`,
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
    // Fetch parallel: profile + reviews simultaneously
    [lawyer, reviews] = await Promise.all([
      getPublicLawyerProfileBySlugRSC(slug),
      getPublicReviews({ lawyer_slug: slug }).catch(() => []),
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
              <button
                type="button"
                className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-600 hover:underline transition-colors"
              >
                <svg
                  className="w-3 h-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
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