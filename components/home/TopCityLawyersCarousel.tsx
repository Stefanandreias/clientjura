// components/home/TopCityLawyersCarousel.tsx
"use client";

import * as React from "react";
import Link from "next/link";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { LawyerClassicCard } from "@/components/lawyers/LawyerClassicCard";
import { TopRatedBadge } from "@/components/lawyers/TopRatedBadge";
import { usePresenceContext } from "@/lib/pusher/LawyerPresenceProvider";
import type { LawyerCardUI } from "@/lib/services/lawyers/types";

interface TopCityLawyersCarouselProps {
  cityLabel: string;
  lawyers: LawyerCardUI[];
}

/**
 * Carusel „Top-bewertete Rechtsanwälte in {Stadt}” pentru paginile de oraș.
 * Folosește EXACT același card clasic (LawyerClassicCard) ca și caruselele
 * global / avocați noi. Singura diferență vizuală: badge-ul verde „Top bewertet”
 * (badge-ul galben „Neu auf Juravia” NU se afișează aici, fiind suprascris).
 * Scroll/drag controlat de utilizator (fără marquee auto).
 */
export default function TopCityLawyersCarousel({
  cityLabel,
  lawyers,
}: TopCityLawyersCarouselProps) {
  const presence = usePresenceContext();
  const isLawyerOnline = React.useCallback(
    (id: string) => {
      return presence?.isLawyerOnline ? presence.isLawyerOnline(id) : false;
    },
    [presence]
  );

  if (!lawyers?.length) return null;

  const showNavigation = lawyers.length > 4;

  return (
    <section
      className="w-full bg-white pb-4"
      aria-labelledby="top-city-lawyers-heading"
    >
      <Carousel
        className="w-full md:pb-4"
        opts={{ align: "start", slidesToScroll: 1 }}
        aria-label={`Karussell der top-bewerteten Anwälte in ${cityLabel}`}
      >
        <div className="bg-white p-4 border border-[#e7e7e7] rounded-none md:rounded-[8px]">
          <header className="mb-4">
            <h2
              id="top-city-lawyers-heading"
              className="text-base font-bold text-fg"
            >
              Top-bewertete Rechtsanwälte in {cityLabel}
            </h2>
            <p className="text-text-secondary text-sm mt-1">
              Basierend auf verifizierten Bewertungen und deren Anzahl.
            </p>
          </header>

          <CarouselContent className="-ml-4">
            {lawyers.map((lawyer) => {
              const specializationText =
                lawyer.categories.visible.length > 0
                  ? lawyer.categories.visible[0]
                  : "juristische Dienstleistungen";

              return (
                <CarouselItem
                  key={lawyer.id}
                  // Mobile: ~1.75 cards visible (1 + 3/4 of the next) via basis-[57%].
                  // Desktop (lg): each card is 183.46px wide; the item carries the
                  // 16px inter-card gap via `pl-4`, so basis = 183.46 + 16 = 199.46px.
                  className="pl-4 basis-[57%] lg:basis-[199.46px]"
                >
                  <article className="h-full">
                    <Link
                      href={lawyer.href}
                      className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded-xl"
                      aria-label={`Vollständiges Profil von Anwalt ${lawyer.name} ansehen - Spezialist für ${specializationText}`}
                      title={`${lawyer.name} – Anwalt für ${specializationText}`}
                    >
                      <LawyerClassicCard
                        lawyer={lawyer}
                        isOnline={isLawyerOnline(lawyer.id)}
                        badge={<TopRatedBadge />}
                        videoConsultationLabel="Bietet Videoberatung"
                        cardClassName="bg-[#f5f5f5] border-[#868686]"
                        titleClassName="text-sm"
                      />
                    </Link>
                  </article>
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </div>

        {showNavigation && (
          <>
            <CarouselPrevious
              className="hidden sm:flex left-0 md:left-0 lg:left-0 h-10 w-10 rounded-full bg-white shadow-md border border-[#cfdad4] items-center justify-center"
              aria-label="Vorherige Anwälte anzeigen"
            >
              <svg viewBox="0 0 24 24" width="16px" data-rtl-flip="true" aria-hidden="true">
                <path d="M14.09 19.24a.87.87 0 0 1-.64-.27l-6.06-6.06c-.25-.25-.39-.59-.39-.94s.12-.69.36-.94l6.06-6.06a.909.909 0 0 1 1.3 1.27l-.02.02-5.69 5.72 5.72 5.72c.35.35.36.91.02 1.27l-.02.02a.9.9 0 0 1-.64.27" />
              </svg>
            </CarouselPrevious>

            <CarouselNext
              className="hidden sm:flex right-0 md:right-0 lg:right-0 h-10 w-10 rounded-full bg-white shadow-md border border-[#cfdad4] items-center justify-center"
              aria-label="Nächste Anwälte anzeigen"
            >
              <svg viewBox="0 0 24 24" width="16px" data-rtl-flip="true" aria-hidden="true">
                <path d="M9.91 19.24c.24 0 .47-.09.64-.27l6.06-6.06c.25-.25.39-.59.39-.94s-.12-.69-.36-.94l-6.06-6.06a.909.909 0 0 0-1.3 1.27l.02.02 5.69 5.72-5.72 5.72c-.35.35-.36.91-.02 1.27l.02.02c.17.17.4.27.64.27" />
              </svg>
            </CarouselNext>
          </>
        )}
      </Carousel>
    </section>
  );
}
