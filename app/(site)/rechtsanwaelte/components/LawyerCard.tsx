'use client';

import Link from "next/link";
import Image from "next/image";
import { Tooltip } from "./ui/Tooltip";
import { OnlineBadge } from "./ui/OnlineBadge";
import { usePresenceContext } from "@/lib/pusher/LawyerPresenceProvider";

interface LanguageMini {
  id: number;
  name: string;
  icon_url?: string | null;
}

interface CategoryMini {
  id: string;
  title: string;
}

interface SubcategoryMini {
  id: string;
  title: string;
}

export interface LawyerCardProps {
  lawyer_id: string;
  business_name: string;
  /** ✅ Slug from backend — preferred over reconstructing from business_name */
  slug?: string | null;
  avatar_url?: string | null;
  address?: string | null;
  years_of_experience?: string | null;
  kyc_status?: string;
  legal_verified?: boolean;
  languages?: LanguageMini[];
  categories?: CategoryMini[];
  subcategories?: SubcategoryMini[];
  price_from?: string | null;

  // ✅ Rating (aliniat cu backend-ul)
  avg_rating?: string | null;
  reviews_count?: number;

  // (opțional) legacy fallback
  rating?: number;
  review_count?: number;

  consultation_duration?: string;
  priority?: boolean;
  last_seen?: string | null;
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://juravia.at";

/**
 * Fallback slug builder — used only if backend doesn't provide a slug.
 * Backend slug is preferred (DB-controlled, stable).
 */
function createSlugFallback(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function LawyerCard({
  lawyer_id,
  business_name,
  slug,
  avatar_url,
  address,
  years_of_experience,
  kyc_status,
  legal_verified,
  categories,
  subcategories,
  price_from,
  avg_rating,
  reviews_count,
  rating,
  review_count,
  priority = false,
}: LawyerCardProps) {
  const { isLawyerOnline } = usePresenceContext();
  const isOnline = isLawyerOnline(lawyer_id);

  const allSpecializations = [
    ...(subcategories || []),
    ...(categories || []),
  ];

  const isVerified = kyc_status === 'verified' || legal_verified === true;

  // ✅ Use backend slug if available, fallback to generated
  const effectiveSlug = slug || createSlugFallback(business_name);

  // ✅ NEW URL: /anwalt/{slug} (was /rechtsanwaelte/{slug})
  const lawyerUrl = `/anwalt/${effectiveSlug}`;
  const absoluteLawyerUrl = `${SITE_URL}${lawyerUrl}`;

  const specializationText =
    allSpecializations.length > 0
      ? allSpecializations[0].title
      : "juristische Dienstleistungen";

  // Rating logic
  const effectiveReviewsCount =
    typeof reviews_count === "number"
      ? reviews_count
      : typeof review_count === "number"
        ? review_count
        : 0;

  const effectiveRatingRaw =
    avg_rating != null
      ? Number(avg_rating)
      : typeof rating === "number"
        ? rating
        : null;

  const hasRating =
    effectiveRatingRaw != null &&
    Number.isFinite(effectiveRatingRaw) &&
    effectiveReviewsCount > 0;

  const ratingDisplay = hasRating
    ? new Intl.NumberFormat("de-AT", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(effectiveRatingRaw as number)
    : null;

  // ✅ JSON-LD with absolute URL (Google-preferred)
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LegalService",
    name: business_name,
    image: avatar_url || undefined,
    address: address
      ? {
          "@type": "PostalAddress",
          streetAddress: address,
          addressCountry: "AT",
        }
      : undefined,
    priceRange: price_from ? `${price_from} €` : undefined,
    aggregateRating: hasRating
      ? {
          "@type": "AggregateRating",
          ratingValue: effectiveRatingRaw,
          reviewCount: effectiveReviewsCount,
          bestRating: "5",
          worstRating: "1",
        }
      : undefined,
    url: absoluteLawyerUrl,
  };

  return (
    <article
      className="bg-white md:rounded-xl overflow-hidden border-y md:border border-y-border-light md:border-border-light
                 flex flex-row lg:flex-col max-h-full
                 group
                 transition-shadow duration-200
                 hover:shadow-[0_4px_8px_rgba(15,23,42,0.06)]"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <Link
        href={lawyerUrl}
        className="contents"
        aria-label={`Vollständiges Profil von Anwalt ${business_name} ansehen - Spezialist für ${specializationText}`}
      >
        <div className="relative shrink-0 w-37.5 h-auto min-h-50 lg:w-full lg:h-40 lg:min-h-0 py-2 pl-2 lg:p-0 rounded-md lg:rounded-none">
          <div className="relative w-full h-full overflow-hidden rounded-md lg:rounded-none bg-linear-to-br from-gray-100 to-gray-200">
            {avatar_url ? (
              <Image
                src={avatar_url}
                alt={`Anwalt ${business_name} - spezialisiert auf ${specializationText}`}
                fill
                sizes="(max-width: 768px) 128px, (max-width: 1200px) 50vw, 33vw"
                quality={80}
                className="object-cover object-center lg:object-top"
                loading={priority ? "eager" : "lazy"}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-linear-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-2xl font-bold">
                  {business_name.charAt(0).toUpperCase()}
                </div>
              </div>
            )}
          </div>

          {isOnline && (
            <div className="absolute top-3 right-1 lg:top-2 lg:right-2 z-10">
              <OnlineBadge />
            </div>
          )}
        </div>

        <div className="flex-1 p-3 flex flex-col min-h-0 lg:flex-none">
          <header className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold text-primar">
              {business_name}
            </h3>
            {isVerified && (
              <Tooltip text="Dieser Anwalt ist verifiziert" position="top">
                <div className="shrink-0">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-label="Verifizierter Anwalt"
                    className="lg:w-5 lg:h-5 cursor-help"
                  >
                    <path d="M8.65383 1.06869C9.39499 0.310437 10.605 0.310438 11.3462 1.06869L12.1419 1.88272C12.5405 2.29058 13.0987 2.49623 13.6631 2.4432L14.7895 2.33737C15.8387 2.23878 16.7656 3.02615 16.8519 4.08927L16.9446 5.2306C16.991 5.80245 17.288 6.32318 17.754 6.6498L18.6841 7.30168C19.5504 7.90889 19.7605 9.1152 19.1516 9.98575L18.4978 10.9203C18.1703 11.3886 18.0671 11.9808 18.2167 12.5342L18.5153 13.6388C18.7934 14.6677 18.1884 15.7285 17.1691 15.9991L16.0749 16.2896C15.5266 16.4352 15.0716 16.8217 14.8348 17.343L14.3621 18.3834C13.9218 19.3526 12.7848 19.7715 11.8321 19.3156L10.8094 18.8262C10.297 18.5809 9.70301 18.5809 9.19059 18.8262L8.16786 19.3156C7.21522 19.7715 6.07816 19.3526 5.63788 18.3834L5.16522 17.343C4.9284 16.8217 4.47338 16.4352 3.92513 16.2896L2.83089 15.9991C1.81162 15.7285 1.20661 14.6677 1.48471 13.6388L1.78327 12.5342C1.93286 11.9808 1.82972 11.3886 1.50217 10.9203L0.848418 9.98575C0.239464 9.1152 0.449585 7.90889 1.31594 7.30168L2.24603 6.6498C2.71203 6.32318 3.00902 5.80245 3.05544 5.2306L3.14808 4.08927C3.23437 3.02615 4.1613 2.23878 5.21053 2.33737L6.33695 2.4432C6.90132 2.49623 7.45948 2.29058 7.85815 1.88272L8.65383 1.06869Z" fill="url(#paint0_linear_36_49)" />
                    <path d="M9.06184 13.6234C8.75792 13.6234 8.454 13.5071 8.2225 13.2756L5.84814 10.9012C5.38395 10.437 5.38395 9.6867 5.84814 9.22251C6.31233 8.75832 7.06263 8.75832 7.52682 9.22251L9.06184 10.7575L12.9712 6.84814C13.4354 6.38395 14.1857 6.38395 14.6499 6.84814C15.1141 7.31233 15.1141 8.06263 14.6499 8.52682L9.90118 13.2756C9.66968 13.5071 9.36576 13.6234 9.06184 13.6234Z" fill="#007004" />
                    <defs>
                      <linearGradient id="paint0_linear_36_49" x1="10" y1="0.5" x2="10" y2="19.5" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#63ED67" />
                        <stop offset="1" stopColor="#30C935" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </Tooltip>
            )}
          </header>

          {address && (
            <div className="flex items-center gap-1 mb-2 md:pb-2 md:border-b border-border-light">
              <svg xmlns="http://www.w3.org/2000/svg" fill="#006ce4" viewBox="0 0 128 128" width="14px" className="shrink-0" aria-hidden="true">
                <path d="M64 128a8 8 0 0 1-4.48-1.36 8.1 8.1 0 0 1-2.24-2.25C45.75 107 19 64.48 19 45.08c0-24.853 20.147-45 45-45s45 20.147 45 45c0 19.42-26.75 61.92-38.25 79.3A8.13 8.13 0 0 1 64 128M64 8c-20.445.05-36.995 16.635-37 37.08 0 4.48 2.66 23.11 36.92 74.88h.1c17.91-27 37-60.83 37-74.92C100.992 24.603 84.437 8.039 64 8M50.17 70.18a6.81 6.81 0 0 1-5.91-3.4 6.87 6.87 0 0 1-.4-6l4-9.26-7.21-6.39a6.64 6.64 0 0 1 4.6-11.63h8.06l4.48-10.33c0-.1.09-.19.14-.29a6.88 6.88 0 0 1 9.293-2.884l.007.004a6.93 6.93 0 0 1 2.85 2.85c0 .1.09.19.13.29l4.48 10.36h8a6.63 6.63 0 0 1 4.58 11.59l-7.15 6.39 4 9.21a6.81 6.81 0 0 1-9.68 8.57L64 63.37l-10.5 5.92a6.73 6.73 0 0 1-3.33.89M64 54.78a4 4 0 0 1 2 .51l9.4 5.31-3.73-8.6a4 4 0 0 1 1-4.58l6.65-5.93h-7.26a4 4 0 0 1-3.67-2.41L64 29l-4.4 10.1a4 4 0 0 1-3.67 2.4H48.7l6.68 5.93a4 4 0 0 1 1 4.59l-3.73 8.58 9.41-5.31a4 4 0 0 1 1.94-.51m18-15.66"></path>
              </svg>
              <span className="text-xs font-medium text-focus line-clamp-1">
                {address}
              </span>
            </div>
          )}

          <div className="mb-1 lg:mb-4">
            {allSpecializations.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap mb-2">
                {allSpecializations.slice(0, 3).map((spec, index) => (
                  <span
                    key={spec.id}
                    className={`inline-block text-xs py-1 px-2 bg-gray-50 border border-border-light rounded-full text-placeholder ${index === 2 ? 'lg:hidden' : ''}`}
                  >
                    {spec.title}
                  </span>
                ))}
                {allSpecializations.length > 3 && (
                  <span className="inline-flex items-center justify-center w-6 h-6 bg-gray-100 text-xs font-medium text-gray-700 rounded-full lg:hidden">
                    +{allSpecializations.length - 3}
                  </span>
                )}
                {allSpecializations.length > 2 && (
                  <span className="hidden lg:inline-flex items-center justify-center w-6 h-6 bg-gray-100 text-xs font-medium text-placeholder rounded-full">
                    +{allSpecializations.length - 2}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center gap-2" data-testid="review-score">
              <span className="sr-only">
                {hasRating
                  ? `Bewertungen von Nutzern, ${ratingDisplay} von 5 Sternen, aus ${effectiveReviewsCount} Bewertungen`
                  : `Noch keine Bewertungen, ${effectiveReviewsCount} Bewertungen`}
              </span>

              <span aria-hidden="true" className="inline-flex">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" className="block" fill="#febb02">
                  <path d="M23.555 8.729a1.505 1.505 0 0 0-1.406-.98h-6.087a.5.5 0 0 1-.472-.334l-2.185-6.193a1.5 1.5 0 0 0-2.81 0l-.005.016-2.18 6.177a.5.5 0 0 1-.471.334H1.85A1.5 1.5 0 0 0 .887 10.4l5.184 4.3a.5.5 0 0 1 .155.543l-2.178 6.531a1.5 1.5 0 0 0 2.31 1.684l5.346-3.92a.5.5 0 0 1 .591 0l5.344 3.919a1.5 1.5 0 0 0 2.312-1.683l-2.178-6.535a.5.5 0 0 1 .155-.543l5.194-4.306a1.5 1.5 0 0 0 .433-1.661"></path>
                </svg>
              </span>

              <div className="flex flex-wrap items-baseline gap-x-1 text-sm text-text-primary">
                <span aria-hidden="true" className="font-semibold">
                  {hasRating ? ratingDisplay : "—"}
                </span>
                <span aria-hidden="true" className="font-semibold"></span>
                <span aria-hidden="true" className="text-xs text-text-secondary">
                  ({effectiveReviewsCount} Bewertungen)
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-around items-center mt-auto gap-2 lg:gap-0">
            <div className="flex flex-col items-center p-1.5 lg:p-2 gap-0.5 text-xs flex-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#1a1a1a" className="lg:w-5 lg:h-5" aria-hidden="true">
                <g clipPath="url(#clip0_4418_8672)">
                  <path d="M21.25 18.4701L19.6 18.8601C19.23 18.9501 18.94 19.2301 18.86 19.6001L18.51 21.0701C18.32 21.8701 17.3 22.1201 16.77 21.4901L13.78 18.0501C13.54 17.7701 13.67 17.3301 14.03 17.2401C15.8 16.8101 17.39 15.8201 18.56 14.4101C18.75 14.1801 19.09 14.1501 19.3 14.3601L21.52 16.5801C22.28 17.3401 22.01 18.2901 21.25 18.4701Z" />
                  <path d="M2.69992 18.4701L4.34992 18.8601C4.71992 18.9501 5.00992 19.2301 5.08992 19.6001L5.43992 21.0701C5.62992 21.8701 6.64992 22.1201 7.17992 21.4901L10.1699 18.0501C10.4099 17.7701 10.2799 17.3301 9.91992 17.2401C8.14992 16.8101 6.55992 15.8201 5.38992 14.4101C5.19992 14.1801 4.85992 14.1501 4.64992 14.3601L2.42992 16.5801C1.66992 17.3401 1.93992 18.2901 2.69992 18.4701Z" />
                  <path d="M12 2C8.13 2 5 5.13 5 9C5 10.45 5.43 11.78 6.17 12.89C7.25 14.49 8.96 15.62 10.95 15.91C11.29 15.97 11.64 16 12 16C12.36 16 12.71 15.97 13.05 15.91C15.04 15.62 16.75 14.49 17.83 12.89C18.57 11.78 19 10.45 19 9C19 5.13 15.87 2 12 2ZM15.06 8.78L14.23 9.61C14.09 9.75 14.01 10.02 14.06 10.22L14.3 11.25C14.49 12.06 14.06 12.38 13.34 11.95L12.34 11.36C12.16 11.25 11.86 11.25 11.68 11.36L10.68 11.95C9.96 12.37 9.53 12.06 9.72 11.25L9.96 10.22C10 10.03 9.93 9.75 9.79 9.61L8.94 8.78C8.45 8.29 8.61 7.8 9.29 7.69L10.36 7.51C10.54 7.48 10.75 7.32 10.83 7.16L11.42 5.98C11.74 5.34 12.26 5.34 12.58 5.98L13.17 7.16C13.25 7.32 13.46 7.48 13.65 7.51L14.72 7.69C15.39 7.8 15.55 8.29 15.06 8.78Z" />
                </g>
                <defs>
                  <clipPath id="clip0_4418_8672">
                    <rect width="24" height="24" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              <span className="text-text-primary text-[10px] lg:text-xs">Erfahrung</span>
              <span className="font-semibold text-text-primary text-xs lg:text-sm">
                {years_of_experience ? `${years_of_experience} Jahre` : '—'}
              </span>
            </div>

            <div className="h-8 lg:h-10 w-px bg-gray-200" aria-hidden="true"></div>

            <div className="flex flex-col items-center p-1.5 lg:p-2 gap-0.5 text-xs flex-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#1a1a1a">
                <g clipPath="url(#clip0_4418_8015)">
                  <path d="M21.15 6.17C20.74 5.95 19.88 5.72 18.71 6.54L17.24 7.58C17.13 4.47 15.78 3.25 12.5 3.25H6.5C3.08 3.25 1.75 4.58 1.75 8V16C1.75 18.3 3 20.75 6.5 20.75H12.5C15.78 20.75 17.13 19.53 17.24 16.42L18.71 17.46C19.33 17.9 19.87 18.04 20.3 18.04C20.67 18.04 20.96 17.93 21.15 17.83C21.56 17.62 22.25 17.05 22.25 15.62V8.38C22.25 6.95 21.56 6.38 21.15 6.17ZM11 11.38C9.97 11.38 9.12 10.54 9.12 9.5C9.12 8.46 9.97 7.62 11 7.62C12.03 7.62 12.88 8.46 12.88 9.5C12.88 10.54 12.03 11.38 11 11.38Z" />
                </g>
                <defs>
                  <clipPath id="clip0_4418_8015">
                    <rect width="24" height="24" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              <span className="text-text-primary text-[10px] lg:text-xs">Beratung</span>
              <span className="font-semibold text-text-primary text-xs lg:text-sm">
                {price_from ? `${price_from} €` : "—"}
              </span>
            </div>
          </div>

          <span className="sr-only">
            Vollständiges Profil von Anwalt {business_name} ansehen - Spezialist für {specializationText}
          </span>
        </div>
      </Link>
    </article>
  );
}