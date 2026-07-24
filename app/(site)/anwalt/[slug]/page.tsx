// app/(site)/anwalt/[slug]/page.tsx
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";

// ✅ Imports updated: components stay in /rechtsanwaelte/components/
import ProfilHeader from "../../rechtsanwaelte/components/profile/ProfilHeader";
import { AboutSection } from "../../rechtsanwaelte/components/profile/AboutSection";
import ServicesFeesSection from "../../rechtsanwaelte/components/profile/ServicesFeesSection";
import { ReviewsSection } from "../../rechtsanwaelte/components/profile/ReviewSection";
import CertificatesSection from "../../rechtsanwaelte/components/profile/CertificatesSection";
import VideoSection from "../../rechtsanwaelte/components/profile/VideoSection";
import { normalizeProfileVideos } from "@/lib/services/lawyers/videoProfileService";
import BookingWidget from "../../rechtsanwaelte/components/profile/BookingWidget";
import MobileBookingSheetWrapper from "../../rechtsanwaelte/components/profile/MobileBookingSheetWrapper";
import { ViewTracker } from "../../rechtsanwaelte/components/ViewTracker";

import { getPublicLawyerProfileBySlugRSC } from "@/lib/services/lawyers/lawyers.ssr";
import type { PublicLawyerProfile } from "@/lib/services/lawyers/types";
import PublicProfileTracker from "@/components/global/PublicProfileTracker";
import { getPublicReviews } from "@/lib/review";
import type { ReviewPublicItem } from "@/lib/review";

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
  const tags = (lawyer.services ?? [])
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
// HELPER: Generate SEO Description
// Uses the same profile subject as the title: lawyer, location and primary field.
// ============================================
function generateSeoDescription(lawyer: PublicLawyerProfile, city: string | null): string {
  const name = cleanBusinessName(lawyer.business_name) || lawyer.business_name;
  const mainCategory = lawyer.categories[0]?.title;
  const location = city ? ` in ${city}` : "";
  const specialization = mainCategory ? ` für ${mainCategory}` : "";

  return `Anwalt ${name}${location}${specialization}. Profil, Erfahrung, Bewertungen und Kontakt auf Juravia.`;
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
          itemListElement: (lawyer.services ?? []).map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.name,
              description: service.description || undefined,
              keywords: service.tags || undefined,
            },
            price: service.price || undefined,
            priceCurrency: service.currency,
          })),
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

function generateProfileBreadcrumbJsonLd(lawyer: PublicLawyerProfile, slug: string) {
  const profileUrl = `${SITE_URL}${PROFILE_PATH}/${slug}`;
  const profileLabel = cleanBusinessName(lawyer.business_name) || lawyer.business_name;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Startseite",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Anwälte",
        item: `${SITE_URL}/rechtsanwaelte`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: profileLabel,
        item: profileUrl,
      },
    ],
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
  } catch {
    notFound();
  }

  const jsonLd = generateLawyerJsonLd(lawyer, slug);
  const breadcrumbJsonLd = generateProfileBreadcrumbJsonLd(lawyer, slug);

  // Public profile videos come embedded in the lawyer profile response (already
  // filtered to active + ready by the API); normalize + cap to 3 for display.
  const videos = normalizeProfileVideos(lawyer.videos);
  const hasActiveServices =
    (lawyer.service_groups ?? []).some((group) =>
      group.services.some((service) => service.is_active),
    ) || (lawyer.services ?? []).some((service) => service.is_active);

  return (
    <>
      <PublicProfileTracker vendorSlug={slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div
        className="max-w-7xl mx-auto p-4 md:py-10 md:px-14 text-[#222222]"
      >
        <nav aria-label="Breadcrumbs" className="mb-6 pt-[2px]">
          <ol className="flex flex-wrap items-center text-xs leading-5">
            <li className="mr-2">
              <Link href="/" className="text-focus transition-colors hover:underline">
                Startseite
              </Link>
            </li>
            <li className="mr-2 text-[#595959]" aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" className="mt-[2px]">
                <path d="M9.91 19.24c.24 0 .47-.09.64-.27l6.06-6.06c.25-.25.39-.59.39-.94s-.12-.69-.36-.94l-6.06-6.06a.909.909 0 0 0-1.3 1.27l.02.02 5.69 5.72-5.72 5.72c-.35.35-.36.91-.02 1.27l.02.02c.17.17.4.27.64.27" fill="currentColor" />
              </svg>
            </li>
            <li className="mr-2">
              <Link href="/rechtsanwaelte" className="text-focus transition-colors hover:underline">
                Anwälte
              </Link>
            </li>
            <li className="mr-2 text-[#595959]" aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" className="mt-[2px]">
                <path d="M9.91 19.24c.24 0 .47-.09.64-.27l6.06-6.06c.25-.25.39-.59.39-.94s-.12-.69-.36-.94l-6.06-6.06a.909.909 0 0 0-1.3 1.27l.02.02 5.69 5.72-5.72 5.72c-.35.35-.36.91-.02 1.27l.02.02c.17.17.4.27.64.27" fill="currentColor" />
              </svg>
            </li>
            <li className="text-[#1a1a1a]" aria-current="page">
              {cleanBusinessName(lawyer.business_name) || lawyer.business_name}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[70fr_25fr] gap-6 lg:gap-16 relative items-start">
          {/* min-w-0: a grid item defaults to min-width:auto and won't shrink
              below its content's intrinsic width. Without this, the Video
              carousel's horizontal content forces this column (and the page)
              wider. min-w-0 lets the column stay at its track size so the
              carousel scrolls internally instead of overflowing the page. */}
          <div className="space-y-10 min-w-0">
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
            {lawyer.bio?.trim() && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-text-primary">Über mich</h2>
                <AboutSection bio={lawyer.bio} />
              </div>
            )}

            {/* Public profile videos from the API (normalized, max 3). */}
            {videos.length > 0 && <VideoSection videos={videos} />}

            {hasActiveServices && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-text-primary">
                  Dienstleistungen und Preise
                </h2>
                <ServicesFeesSection
                  serviceGroups={lawyer.service_groups ?? []}
                  services={lawyer.services ?? []}
                />
              </div>
            )}
            {lawyer.certificates.length > 0 && (
              <div className="space-y-4">
                <CertificatesSection certificates={lawyer.certificates} />
              </div>
            )}

            <div className="space-y-4 pb-40">
              <h2 className="text-xl font-bold text-text-primary">Bewertungen</h2>
              <ReviewsSection
                reviews={reviews}
                lawyerId={lawyer.lawyer_id}
              />
            </div>
          </div>

          <div className="hidden lg:block relative h-full">
            <BookingWidget
              lawyerId={lawyer.lawyer_id}
              className="lg:sticky lg:top-4"
            />
          </div>
        </div>
        <MobileBookingSheetWrapper lawyer={lawyer} />
      </div>
    </>
  );
}
