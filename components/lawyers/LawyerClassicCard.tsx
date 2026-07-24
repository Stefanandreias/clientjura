// components/lawyers/LawyerClassicCard.tsx
// Card-ul „clasic” de avocat, reutilizabil între carusele. Stilul este identic
// cu cardurile din „Neue Rechtsanwälte auf Juravia” / caruselul pe oraș.
//
// Slot de badge:
//   - dacă se transmite `badge`, acela are prioritate (ex: „Top bewertet”);
//   - altfel, se afișează „Neu auf Juravia” doar dacă lawyer.isNewToJuravia.
"use client";

import * as React from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { OnlineBadge } from "@/app/(site)/rechtsanwaelte/components/ui/OnlineBadge";
import { NewToJuraviaBadge } from "@/components/lawyers/NewToJuraviaBadge";
import { ReviewStars } from "@/components/reviews/ReviewStars";
import type { LawyerCardUI } from "@/lib/services/lawyers/types";

function optimizeCloudinaryUrl(url: string, width: number = 800): string {
  if (!url?.includes("cloudinary.com")) return url;
  try {
    const transformations = `c_lfill,ar_4:3,w_${width},q_85,f_auto,g_auto`;
    return url.replace("/upload/", `/upload/${transformations}/`);
  } catch {
    return url;
  }
}

/** Fallback avatar shown when a lawyer has no usable image (public/assets/). */
const PLACEHOLDER_IMAGE = "/assets/placeholder.png";

/** Only a non-empty string is safe to hand to next/image as `src`. */
function isUsableImageSrc(url: unknown): url is string {
  return typeof url === "string" && url.trim().length > 0;
}

type LawyerClassicCardProps = {
  lawyer: LawyerCardUI;
  isOnline?: boolean;
  /** Badge personalizat (ex: <TopRatedBadge/>). Are prioritate față de badge-ul „Neu”. */
  badge?: React.ReactNode;
  /** Eticheta pentru consultația video. Implicit „Bietet Videoberatung an”;
      caruselele cu carduri înguste (ex: TopCity) o pot scurta ca să nu wrap-uiască. */
  videoConsultationLabel?: string;
  cardClassName?: string;
  titleClassName?: string;
};

export function LawyerClassicCard({
  lawyer,
  isOnline = false,
  badge,
  videoConsultationLabel = "Bietet Videoberatung an",
  cardClassName,
  titleClassName,
}: LawyerClassicCardProps) {
  // Defensive: lawyer data may be incomplete — never let a missing field crash
  // or break the card. Layout/markup below is unchanged.
  const displayName = lawyer.name?.trim() || "Rechtsanwält:in";

  const specializationText =
    lawyer.categories?.visible?.length
      ? lawyer.categories.visible[0]
      : "juristische Dienstleistungen";

  const effectiveReviewsCount = lawyer.reviews_count ?? 0;
  const effectiveRatingRaw =
    lawyer.avg_rating != null ? Number(lawyer.avg_rating) : null;
  const hasRating =
    effectiveRatingRaw != null &&
    Number.isFinite(effectiveRatingRaw) &&
    effectiveReviewsCount > 0;

  const badgeNode =
    badge ?? (lawyer.isNewToJuravia ? <NewToJuraviaBadge /> : null);

  // Validate the avatar up-front; fall back to the placeholder on load error so
  // next/image never receives an invalid src and never shows a broken image.
  const initialImageSrc = isUsableImageSrc(lawyer.imageUrl)
    ? optimizeCloudinaryUrl(lawyer.imageUrl, 800)
    : PLACEHOLDER_IMAGE;
  const [imageSrc, setImageSrc] = React.useState(initialImageSrc);
  React.useEffect(() => {
    setImageSrc(initialImageSrc);
  }, [initialImageSrc]);

  return (
    <Card
      className={`flex flex-col h-full py-0 rounded-xl shadow-lg hover:shadow-md transition-shadow ${cardClassName ?? ""}`}
    >
      <div className="relative w-full aspect-4/3 overflow-hidden rounded-t-xl bg-gray-100 shrink-0">
        <Image
          src={imageSrc}
          alt={`Anwalt ${displayName} - spezialisiert auf ${specializationText}`}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 280px, (max-width: 768px) 320px, (max-width: 1024px) 280px, (max-width: 1280px) 240px, 220px"
          loading="lazy"
          quality={90}
          placeholder="blur"
          blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2YzZjRmNiIvPjwvc3ZnPg=="
          onError={() => {
            if (imageSrc !== PLACEHOLDER_IMAGE) setImageSrc(PLACEHOLDER_IMAGE);
          }}
        />

        {isOnline && (
          <div className="absolute top-3 left-3 z-10">
            <OnlineBadge />
          </div>
        )}

        <FavoriteButton lawyerId={lawyer.id} lawyerName={displayName} />
      </div>

      <CardContent className="flex-1 p-3 md:p-3 grid grid-rows-[auto_auto_1fr_auto] gap-0">
        <header className="flex flex-col min-w-0 mb-0.5">
          <div className="mb-4 flex justify-between items-center gap-2">
            <ReviewStars
              rating={hasRating ? (effectiveRatingRaw as number) : 0}
              reviewCount={effectiveReviewsCount}
            />
            {badgeNode}
          </div>

          {/* Single line: min-w-0 on the flex parent + min-w-0 truncate on the
              title means a long name shrinks to one ellipsised line instead of
              widening the header (which would push the badge/price out of the
              card). The verified icon stays shrink-0 so it's never clipped. */}
          <div className="flex items-center gap-2 min-w-0">
            <h3
              title={displayName}
              className={`min-w-0 truncate whitespace-nowrap ${titleClassName ?? "text-base"} font-semibold text-fg`}
            >
              {displayName}
            </h3>
            {lawyer.isVerified && (
              <svg
                fill="#0064e0"
                width="16"
                height="16"
                viewBox="0 0 84 84"
                aria-label="Verifizierter Anwalt"
                role="img"
                className="shrink-0"
              >
                <path d="m50.4.47c1.79-.97,4.02-.37,5.08,1.36l4.99,8.17,9.57.24c2.03.05,3.67,1.69,3.72,3.72l.24,9.57,8.17,4.99c1.74,1.06,2.34,3.3,1.36,5.08l-4.58,8.4,4.58,8.4c.97,1.79.37,4.02-1.36,5.08l-8.17,4.99-.24,9.57c-.05,2.03-1.69,3.67-3.72,3.72l-9.57.24-4.99,8.17c-1.06,1.74-3.3,2.34-5.08,1.36l-8.4-4.58-8.4,4.58c-1.79.97-4.02.37-5.08-1.36l-4.99-8.17-9.57-.24c-2.03-.05-3.67-1.69-3.72-3.72l-.24-9.57-8.17-4.99c-1.74-1.06-2.34-3.3-1.36-5.08l4.58-8.4L.47,33.6c-.97-1.79-.37-4.02,1.36-5.08l8.17-4.99.24-9.57c.05-2.03,1.69-3.67,3.72-3.72l9.57-.24L28.51,1.83c1.06-1.74,3.3-2.34,5.08-1.36l8.4,4.58L50.4.47Zm9.31,34.92c1.62-1.35,1.84-3.76.49-5.38-1.35-1.62-3.76-1.84-5.38-.49l-.26.21c-6.64,5.54-12.84,11.59-18.52,18.1l-6.62-6.62c-1.49-1.49-3.91-1.49-5.4,0-1.49,1.49-1.49,3.91,0,5.4l9.55,9.55c.76.76,1.8,1.16,2.87,1.11,1.07-.05,2.07-.55,2.76-1.37l.21-.26c6.06-7.27,12.77-13.98,20.04-20.04l.26-.21Z" />
              </svg>
            )}
          </div>
        </header>

        <div className="mb-3">
          {lawyer.address && (
            <address className="text-xs md:text-[0.75rem] font-medium underline text-focus not-italic line-clamp-1">
              {lawyer.address}
            </address>
          )}
        </div>

        <div className="flex flex-col justify-between">
          <div className="flex flex-col gap-1.5 mb-2">
            {lawyer.hasServices && (
              <div className="flex gap-1.5 text-text-primary text-xs">
                <svg fill="#1a1a1a" viewBox="0 0 24 24" width="16px" aria-hidden="true">
                  <path d="M4.227 12.567.17 17.525a.75.75 0 0 0 .433 1.21l3.75.75-.565-.498 1.5 4.5a.75.75 0 0 0 1.346.163l3.944-6.258a.75.75 0 1 0-1.268-.8L5.364 22.85l1.347.163-1.5-4.5a.75.75 0 0 0-.565-.498l-3.75-.75.433 1.21 4.057-4.958a.75.75 0 0 0-1.16-.95zm14.386.95 4.057 4.958.433-1.21-3.75.75a.75.75 0 0 0-.565.498l-1.5 4.5 1.346-.163-3.944-6.258a.75.75 0 1 0-1.268.8l3.944 6.258a.75.75 0 0 0 1.346-.163l1.5-4.5-.565.498 3.75-.75a.75.75 0 0 0 .433-1.21l-4.057-4.958a.75.75 0 1 0-1.16.95M19.5 9a7.496 7.496 0 1 1-4.09-6.682.75.75 0 1 0 .68-1.336A8.996 8.996 0 1 0 21 9a.75.75 0 1 0-1.5 0m-2.03-4.28L12 10.19l-1.72-1.72a.75.75 0 1 0-1.06 1.06l1.72 1.72v.002a1.5 1.5 0 0 0 2.12-.002l5.47-5.47a.75.75 0 0 0-1.06-1.06" />
                </svg>
                <span>Transparente Honorare</span>
              </div>
            )}

            {lawyer.hasVideoConsultation && lawyer.price && (
              <div className="flex gap-1.5 items-center text-xs text-text-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <g clipPath="url(#clip0_top_4418_9256)">
                    <path
                      d="M12.53 20.4201H6.21C3.05 20.4201 2 18.3201 2 16.2101V7.79008C2 4.63008 3.05 3.58008 6.21 3.58008H12.53C15.69 3.58008 16.74 4.63008 16.74 7.79008V16.2101C16.74 19.3701 15.68 20.4201 12.53 20.4201Z"
                      stroke="#1a1a1a"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M19.52 17.1001L16.74 15.1501V8.84013L19.52 6.89013C20.88 5.94013 22 6.52013 22 8.19013V15.8101C22 17.4801 20.88 18.0601 19.52 17.1001Z"
                      stroke="#1a1a1a"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M11.5 11C12.3284 11 13 10.3284 13 9.5C13 8.67157 12.3284 8 11.5 8C10.6716 8 10 8.67157 10 9.5C10 10.3284 10.6716 11 11.5 11Z"
                      stroke="#1a1a1a"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_top_4418_9256">
                      <rect width="24" height="24" fill="#6a6a6a" />
                    </clipPath>
                  </defs>
                </svg>
                <p>{videoConsultationLabel}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-end self-end w-full">
            {lawyer.hasVideoConsultation && lawyer.price && (
              <div className="text-end">
                <div className="text-lg text-text-primary font-bold inline-flex items-center justify-end gap-2">
                  {lawyer.price} €
                  <span
                    className="inline-flex mt-0 relative group outline-none z-20"
                    tabIndex={0}
                    role="button"
                    aria-label="Mehr Informationen zum Preis"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <span className="cursor-help inline-flex">
                      <svg viewBox="0 0 24 24" fill="#595959" width="16px" aria-hidden="true">
                        <path d="M14.25 15.75h-.75a.75.75 0 0 1-.75-.75v-3.75a1.5 1.5 0 0 0-1.5-1.5h-.75a.75.75 0 0 0 0 1.5h.75V15a2.25 2.25 0 0 0 2.25 2.25h.75a.75.75 0 0 0 0-1.5M11.625 6a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5M22.5 12c0 5.799-4.701 10.5-10.5 10.5S1.5 17.799 1.5 12 6.201 1.5 12 1.5 22.5 6.201 22.5 12m1.5 0c0-6.627-5.373-12-12-12S0 5.373 0 12s5.373 12 12 12 12-5.373 12-12" />
                      </svg>
                    </span>
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus:opacity-100 focus-within:opacity-100 transition-opacity duration-200 pointer-events-none z-50 shadow-lg">
                      Der Beratungspreis gilt für 30 Min.
                      <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-gray-900" />
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
