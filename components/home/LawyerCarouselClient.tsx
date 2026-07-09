// components/home/LawyerCarouselClient.tsx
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
import { usePresenceContext } from "@/lib/pusher/LawyerPresenceProvider";
import type { LawyerCardUI } from "@/lib/services/lawyers/types";

interface LawyerCarouselClientProps {
  lawyers: LawyerCardUI[];
  title: string;
  subtitle: string;
}

export default function LawyerCarouselClient({
  lawyers,
  title,
  subtitle,
}: LawyerCarouselClientProps) {
  const presence = usePresenceContext();

  const isLawyerOnline = React.useCallback(
    (id: string) => {
      return presence?.isLawyerOnline ? presence.isLawyerOnline(id) : false;
    },
    [presence]
  );

  if (!lawyers?.length) return null;

  // Show navigation only when more than 6 cards (lg basis-1/6)
  const showNavigation = lawyers.length > 6;

  return (
    <section
      className="w-full py-8 bg-white overflow-x-hidden sm:overflow-visible"
      aria-labelledby="recommended-lawyers-heading"
    >
      {/* Titlu/subtitlu dinamice în funcție de modul backend (new_lawyers / discovery) */}
      <header className="px-4 pb-3 md:pb-0">
        <h2
          id="recommended-lawyers-heading"
          className="text-xl md:text-xl font-bold text-fg"
        >
          {title}
        </h2>
        <p className="text-text-secondary text-sm mt-1">{subtitle}</p>
      </header>

      <Carousel
        className="w-full px-4 md:p-4"
        opts={{
          align: "start",
          slidesToScroll: 1,
        }}
        aria-label="Empfohlene Anwälte Karussell"
      >
        <div className="bg-white">
          {/* Gutter lives on the Carousel root (px-4 / md:p-4), NOT on this
              embla track — padding on the transformed track offsets slide 0. */}
          <CarouselContent className="-ml-4">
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
                      />
                    </Link>
                  </article>
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </div>

        {/* Navigation buttons */}
        {showNavigation && (
          <>
            <CarouselPrevious
              className="hidden sm:flex left-0 md:left-0 lg:left-0 h-10 w-10 rounded-full bg-white shadow-md border border-[#cfdad4] items-center justify-center"
              aria-label="Vorherige Anwälte anzeigen"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="16px"
                data-rtl-flip="true"
                aria-hidden="true"
              >
                <path d="M14.09 19.24a.87.87 0 0 1-.64-.27l-6.06-6.06c-.25-.25-.39-.59-.39-.94s.12-.69.36-.94l6.06-6.06a.909.909 0 0 1 1.3 1.27l-.02.02-5.69 5.72 5.72 5.72c.35.35.36.91.02 1.27l-.02.02a.9.9 0 0 1-.64.27" />
              </svg>
            </CarouselPrevious>

            <CarouselNext
              className="hidden sm:flex right-0 md:right-0 lg:right-0 h-10 w-10 rounded-full bg-white shadow-md border border-[#cfdad4] items-center justify-center"
              aria-label="Nächste Anwälte anzeigen"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="16px"
                data-rtl-flip="true"
                aria-hidden="true"
              >
                <path d="M9.91 19.24c.24 0 .47-.09.64-.27l6.06-6.06c.25-.25.39-.59.39-.94s-.12-.69-.36-.94l-6.06-6.06a.909.909 0 0 0-1.3 1.27l.02.02 5.69 5.72-5.72 5.72c-.35.35-.36.91-.02 1.27l.02.02c.17.17.4.27.64.27" />
              </svg>
            </CarouselNext>
          </>
        )}
      </Carousel>
    </section>
  );
}
