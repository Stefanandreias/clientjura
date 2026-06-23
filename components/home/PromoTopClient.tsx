// components/home/PromoTopClient.tsx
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

// ─── Main Component ───────────────────────────────────────────────────────────

interface PromoTopClientProps {
  lawyers: LawyerCardUI[];
  platformAvgRating?: number | null;
  totalReviews?: number | null;
}

export default function PromoTopClient({
  lawyers,
}: PromoTopClientProps) {
  const presence = usePresenceContext();
  const isLawyerOnline = React.useCallback(
    (id: string) => {
      return presence?.isLawyerOnline ? presence.isLawyerOnline(id) : false;
    },
    [presence]
  );

  if (!lawyers?.length) return null;

  // Navigație doar când avem mai multe carduri decât încap pe desktop (lg basis-1/6)
  const showNavigation = lawyers.length > 6;

  return (
    <section
      className="w-full bg-white pt-8 md:py-8"
      aria-labelledby="promo-top-heading"
    >
      <div className="mb-5 px-4">
        <h2
          id="promo-top-heading"
          className="text-xl md:text-xl font-bold tracking-tight text-fg"
        >
          Top-bewertete Rechtsanwälte in Österreich
        </h2>

        {/* Subtitlu responsive: lung pe desktop/tabletă, scurt pe mobil */}
        <p className="mt-1 hidden text-sm text-text-secondary sm:block">
          Finden Sie Rechtsanwälte mit verifizierten Bewertungen und vergleichen
          Sie Profile, Fachgebiete und Beratungsmöglichkeiten auf Juravia.
        </p>
        <p className="mt-1 text-sm text-text-secondary sm:hidden">
          Rechtsanwälte mit verifizierten Bewertungen finden und vergleichen.
        </p>
      </div>

      <Carousel
        className="w-full md:p-4"
        opts={{ align: "start", slidesToScroll: 1 }}
        aria-label="Karussell der top-bewerteten Anwälte"
      >
        <div className="bg-white">
          <CarouselContent className="-ml-4 px-4 md:px-0">
            {lawyers.map((lawyer) => {
              const specializationText =
                lawyer.categories.visible.length > 0
                  ? lawyer.categories.visible[0]
                  : "juristische Dienstleistungen";

              return (
                <CarouselItem
                  key={lawyer.id}
                  className="pl-4 basis-[57%] sm:basis-1/2 lg:basis-1/6"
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
