// app/favorite/page.tsx
"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useFavorites } from "@/lib/hooks/useFavorites";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { OnlineBadge } from '@/app/(site)/rechtsanwaelte/components/ui/OnlineBadge';
import { usePresenceContext } from "@/lib/pusher/LawyerPresenceProvider";
import { Card, CardContent } from "@/components/ui/card";
import type { LawyerCardUI } from "@/lib/services/lawyers/types";
import { processLawyersForCarousel } from "@/lib/services/lawyers/utilis";

/**
 * Optimiert die Cloudinary-URL für ein konsistentes Seitenverhältnis.
 */
function optimizeCloudinaryUrl(url: string, width: number = 800): string {
  if (!url?.includes("cloudinary.com")) return url;

  try {
    const transformations = `c_lfill,ar_4:3,w_${width},q_85,f_auto,g_auto`;
    return url.replace("/upload/", `/upload/${transformations}/`);
  } catch {
    return url;
  }
}

export default function FavoritePage() {
  const { favorites, loadingId, isInitialized } = useFavorites();
  
  // ✅ Presence hook (optional)
  let isLawyerOnline: (id: string) => boolean = () => false;
  
  try {
    const presence = usePresenceContext();
    isLawyerOnline = presence.isLawyerOnline;
  } catch (error) {
    console.warn('[FavoritePage] Presence provider not found');
  }
  
  const [lawyers, setLawyers] = useState<LawyerCardUI[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Anwälte laden, sobald Favoriten vorhanden sind UND der Hook initialisiert ist
  useEffect(() => {
    async function fetchFavoriteLawyers() {
      // Warten, bis der Hook initialisiert ist
      if (!isInitialized) {
        return;
      }

      if (favorites.length === 0) {
        setLawyers([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        const idsParam = favorites.join(",");
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/public/lawyers?ids=${idsParam}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch lawyers");
        }

        const data = await response.json();
        
        const processedLawyers = processLawyersForCarousel(data.results || []);
        
        // Nur Anwälte behalten, die NOCH in den Favoriten sind
        // (falls in der Zwischenzeit einer entfernt wurde)
        const filteredLawyers = processedLawyers.filter(lawyer =>
          favorites.includes(lawyer.id)
        );
        
        setLawyers(filteredLawyers);
      } catch (error) {
        console.error("[FavoritePage] Failed to fetch lawyers:", error);
        toast.error("Die gespeicherten Anwälte konnten nicht geladen werden.");
        setLawyers([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchFavoriteLawyers();
  }, [favorites, isInitialized]);

  // Handle Clear All - ohne reload
  const handleClearAll = () => {
    toast("Alle Anwälte aus den Favoriten entfernen?", {
      action: {
        label: "Ja, entfernen",
        onClick: () => {
          localStorage.removeItem("lawyer_favorites");
          setLawyers([]); // UI sofort aktualisieren
          // useFavorites über window event aktualisieren
          window.dispatchEvent(new Event('storage'));
          toast.success("Alle Favoriten wurden entfernt.");
        },
      },
      cancel: {
        label: "Abbrechen",
        onClick: () => {},
      },
    });
  };

  // Anzahl aus lawyers ableiten (bereits synchronisiert)
  const favoriteCount = lawyers.length;

  // Empty state: nur wenn initialisiert UND keine lawyers UND nicht ladend
  const isEmpty = isInitialized && favoriteCount === 0 && !isLoading;

  // Ladezustand anzeigen, bis der Hook initialisiert ist
  const showLoading = !isInitialized || isLoading;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="w-full mx-auto max-w-350 px-4 py-6">
          {/* Back button */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Zurück
          </Link>

          {/* Title + Actions */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
                Ihre gespeicherten Anwälte
                {favoriteCount > 0 && (
                  <span className="ml-3 text-lg font-normal text-gray-500">
                    ({favoriteCount})
                  </span>
                )}
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Verwalten Sie Ihre Liste gespeicherter Anwälte
              </p>
            </div>

            {/* Clear all button */}
            {!isEmpty && !showLoading && (
              <button
                type="button"
                onClick={handleClearAll}
                disabled={loadingId !== null}
                className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Alle entfernen
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="w-full mx-auto max-w-350 px-4 py-8">
        {showLoading ? (
          /* Loading State */
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-4">
              <svg
                className="animate-spin h-10 w-10 text-blue-600"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <p className="text-sm text-gray-600">Anwälte werden geladen...</p>
            </div>
          </div>
        ) : isEmpty ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-6">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="w-12 h-12 text-gray-400"
              >
                <path d="m12.45 22.33-9.48-9.98c-1.9-1.9-1.9-4.99 0-6.99a4.73 4.73 0 0 1 6.79 0l2.69 2.79 2.69-2.79a4.73 4.73 0 0 1 6.79 0c1.9 1.9 1.9 4.99 0 6.99z"></path>
              </svg>
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Noch keine gespeicherten Anwälte
            </h2>
            <p className="text-gray-600 text-center max-w-md mb-6">
              Entdecken Sie Anwälte und speichern Sie Ihre bevorzugten Profile
              für schnellen Zugriff.
            </p>

            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Anwälte entdecken
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        ) : (
          /* Lawyers Grid */
          <div className="grid grid-cols-1 gap-4 
                          xs:grid-cols-2 xs:gap-3
                          sm:grid-cols-3 sm:gap-4
                          md:grid-cols-4 md:gap-4
                          lg:grid-cols-5 lg:gap-4
                          xl:grid-cols-6 xl:gap-4">
            {lawyers.map((lawyer) => {
              const specializationText =
                lawyer.categories.visible.length > 0
                  ? lawyer.categories.visible[0]
                  : "Rechtsdienstleistungen";

              const isOnline = isLawyerOnline(lawyer.id);

              return (
                <article key={lawyer.id} className="w-full">
                  <Link
                    href={lawyer.href}
                    className="block h-full"
                    aria-label={`Vollständiges Profil von ${lawyer.name} ansehen – Fachgebiet ${specializationText}`}
                  >
                    <Card className="h-full py-0 rounded-xl shadow-lg hover:shadow-md transition-shadow">
                      {/* Imagine */}
                      <div className="relative w-full aspect-4/3 overflow-hidden rounded-t-xl bg-gray-100">
                        <Image
                          src={optimizeCloudinaryUrl(lawyer.imageUrl, 800)}
                          alt={`Anwalt ${lawyer.name} – Fachgebiet ${specializationText}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 640px) 280px, (max-width: 768px) 320px, (max-width: 1024px) 280px, (max-width: 1280px) 240px, 220px"
                          loading="lazy"
                          quality={90}
                          placeholder="blur"
                          blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2YzZjRmNiIvPjwvc3ZnPg=="
                        />

                        {/* BADGE ONLINE */}
                        {isOnline && (
                          <div className="absolute bottom-3 right-3 z-10">
                            <OnlineBadge />
                          </div>
                        )}

                        {/* Favorite Button */}
                        <FavoriteButton
                          lawyerId={lawyer.id}
                          lawyerName={lawyer.name}
                        />
                      </div>

                      {/* Karten-Inhalt */}
                      <CardContent className="p-3 grid grid-rows-[auto_auto_auto_minmax(3.5rem,auto)_minmax(2rem,auto)] gap-0">
                        {/* ROW 1: Nume + Badge */}
                        <header className="flex gap-2 items-center">
                          <h3 className="mb-0.5 line-clamp-2 text-sm md:text-[0.8125rem] font-semibold text-fg">
                            {lawyer.name}
                          </h3>
                          {lawyer.isVerified && (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="#0064e0"
                              width="16"
                              height="16"
                              viewBox="0 0 84 84"
                              aria-label="Verifizierter Anwalt"
                            >
                              <path d="m50.4.47c1.79-.97,4.02-.37,5.08,1.36l4.99,8.17,9.57.24c2.03.05,3.67,1.69,3.72,3.72l.24,9.57,8.17,4.99c1.74,1.06,2.34,3.3,1.36,5.08l-4.58,8.4,4.58,8.4c.97,1.79.37,4.02-1.36,5.08l-8.17,4.99-.24,9.57c-.05,2.03-1.69,3.67-3.72,3.72l-9.57.24-4.99,8.17c-1.06,1.74-3.3,2.34-5.08,1.36l-8.4-4.58-8.4,4.58c-1.79.97-4.02.37-5.08-1.36l-4.99-8.17-9.57-.24c-2.03-.05-3.67-1.69-3.72-3.72l-.24-9.57-8.17-4.99c-1.74-1.06-2.34-3.3-1.36-5.08l4.58-8.4L.47,33.6c-.97-1.79-.37-4.02,1.36-5.08l8.17-4.99.24-9.57c.05-2.03,1.69-3.67,3.72-3.72l9.57-.24L28.51,1.83c1.06-1.74,3.3-2.34,5.08-1.36l8.4,4.58L50.4.47Zm9.31,34.92c1.62-1.35,1.84-3.76.49-5.38-1.35-1.62-3.76-1.84-5.38-.49l-.26.21c-6.64,5.54-12.84,11.59-18.52,18.1l-6.62-6.62c-1.49-1.49-3.91-1.49-5.4,0-1.49,1.49-1.49,3.91,0,5.4l9.55,9.55c.76.76,1.8,1.16,2.87,1.11,1.07-.05,2.07-.55,2.76-1.37l.21-.26c6.06-7.27,12.77-13.98,20.04-20.04l.26-.21Z" />
                            </svg>
                          )}
                        </header>

                        {/* ROW 2: Adresse */}
                        <div className="mb-3">
                          {lawyer.address && (
                            <address className="text-xs md:text-[0.75rem] font-medium underline text-focus not-italic line-clamp-1">
                              {lawyer.address}
                            </address>
                          )}
                        </div>

                        {/* ROW 3: Fachgebiete */}
                        <div className="mb-1.5">
                          {lawyer.categories.visible.length > 0 && (
                            <>
                              {/* MOBILE & TABLET */}
                              <div className="flex items-center gap-2 text-xs text-[#6a6a6a] line-clamp-1 lg:hidden">
                                {lawyer.categories.visible
                                  .slice(0, 2)
                                  .map((category, index) => (
                                    <React.Fragment key={index}>
                                      {index > 0 && (
                                        <span
                                          className="inline-block w-1 h-1 rounded-full bg-gray-400 shrink-0"
                                          aria-hidden="true"
                                        />
                                      )}
                                      <span className="truncate">
                                        {category}
                                      </span>
                                    </React.Fragment>
                                  ))}
                                {lawyer.categories.remainingCount > 0 && (
                                  <span className="ml-1 text-[10px] text-gray-500 shrink-0">
                                    +{lawyer.categories.remainingCount}
                                  </span>
                                )}
                              </div>

                              {/* DESKTOP */}
                              <div className="hidden lg:flex items-center gap-2 text-xs text-[#6a6a6a] line-clamp-1">
                                <span className="truncate">
                                  {lawyer.categories.visible[0]}
                                </span>
                                {(lawyer.categories.visible.length > 1 ||
                                  lawyer.categories.remainingCount > 0) && (
                                  <span className="ml-1 text-[10px] text-gray-500 shrink-0">
                                    +
                                    {lawyer.categories.visible.length -
                                      1 +
                                      lawyer.categories.remainingCount}
                                  </span>
                                )}
                              </div>
                            </>
                          )}
                        </div>

                        {/* ROW 4: Badges */}
                        <div className="flex flex-col gap-1.5">
                          {lawyer.hasServices && (
                            <div className="flex gap-1.5 text-text-primary text-xs">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="#1a1a1a"
                                viewBox="0 0 24 24"
                                width="16px"
                                aria-hidden="true"
                              >
                                <path d="M4.227 12.567.17 17.525a.75.75 0 0 0 .433 1.21l3.75.75-.565-.498 1.5 4.5a.75.75 0 0 0 1.346.163l3.944-6.258a.75.75 0 1 0-1.268-.8L5.364 22.85l1.347.163-1.5-4.5a.75.75 0 0 0-.565-.498l-3.75-.75.433 1.21 4.057-4.958a.75.75 0 0 0-1.16-.95zm14.386.95 4.057 4.958.433-1.21-3.75.75a.75.75 0 0 0-.565.498l-1.5 4.5 1.346-.163-3.944-6.258a.75.75 0 1 0-1.268.8l3.944 6.258a.75.75 0 0 0 1.346-.163l1.5-4.5-.565.498 3.75-.75a.75.75 0 0 0 .433-1.21l-4.057-4.958a.75.75 0 1 0-1.16.95M19.5 9a7.496 7.496 0 1 1-4.09-6.682.75.75 0 1 0 .68-1.336A8.996 8.996 0 1 0 21 9a.75.75 0 1 0-1.5 0m-2.03-4.28L12 10.19l-1.72-1.72a.75.75 0 1 0-1.06 1.06l1.72 1.72v.002a1.5 1.5 0 0 0 2.12-.002l5.47-5.47a.75.75 0 0 0-1.06-1.06"></path>
                              </svg>
                              <span>Transparente Honorare</span>
                            </div>
                          )}

                          {lawyer.hasVideoConsultation && lawyer.price && (
                            <div className="flex gap-1.5 items-center text-xs text-text-primary">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                              >
                                <g clipPath="url(#clip0_4418_9256)">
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
                                  <clipPath id="clip0_4418_9256">
                                    <rect
                                      width="24"
                                      height="24"
                                      fill="#6a6a6a"
                                    />
                                  </clipPath>
                                </defs>
                              </svg>
                              <p>Bietet Videoberatung</p>
                            </div>
                          )}
                        </div>

                        {/* ROW 5: Preis */}
                        <div className="flex flex-col justify-end">
                          {lawyer.hasVideoConsultation && lawyer.price && (
                            <div className="text-end">
                              <div className="text-lg text-text-primary font-semibold inline-flex items-center justify-end gap-1">
                                {lawyer.price} EUR{" "}
                                <span
                                  className="inline-flex mt-0.5 relative group"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                  }}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                  }}
                                >
                                  <span className="cursor-help inline-flex">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      viewBox="0 0 24 24"
                                      fill="#595959"
                                      width="16px"
                                      aria-hidden="true"
                                    >
                                      <path d="M14.25 15.75h-.75a.75.75 0 0 1-.75-.75v-3.75a1.5 1.5 0 0 0-1.5-1.5h-.75a.75.75 0 0 0 0 1.5h.75V15a2.25 2.25 0 0 0 2.25 2.25h.75a.75.75 0 0 0 0-1.5M11.625 6a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5M22.5 12c0 5.799-4.701 10.5-10.5 10.5S1.5 17.799 1.5 12 6.201 1.5 12 1.5 22.5 6.201 22.5 12m1.5 0c0-6.627-5.373-12-12-12S0 5.373 0 12s5.373 12 12 12 12-5.373 12-12"></path>
                                    </svg>
                                  </span>
                                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                                    Preis der Beratung pro 30 Min.
                                    <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-gray-900"></span>
                                  </span>
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}