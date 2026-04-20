// components/home/PromoTopClient.tsx
"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PromoCard {
  type: "promo";
  id: string;
  title?: string;
  ctaLabel?: string;
  ctaHref?: string;
  gradient?: string;
  icon?: React.ReactNode;
}

export interface LawyerCard {
  type: "lawyer";
  id: string;
  name: string;
  imageUrl: string | null;
  href: string;
  priority?: boolean;
}

export type CarouselItem = PromoCard | LawyerCard;

// ─── Icons ────────────────────────────────────────────────────────────────────

const StarIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

// ─── Promo (Ads) Card ─────────────────────────────────────────────────────────

function PromoCardItem({ item }: { item: PromoCard }) {
  const href = item.ctaHref || "#";

  return (
    <Link
      href={href}
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
      aria-label="Ads"
    >
      <div
        // REZOLVARE: Controlăm dimensiunile direct din Tailwind (w-56 h-40 pe mobil, lg:w-44 lg:h-28 pe desktop)
        className="relative w-56 h-40 lg:w-44 lg:h-28 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 transition-transform duration-200 active:scale-95"
      >
        <div className="absolute inset-0 opacity-[0.35] pointer-events-none bg-[radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.10)_1px,transparent_0)] bg-size-[10px_10px]" />

        <div className="absolute top-1.5 left-1.5 z-10 inline-flex items-center rounded-full border border-slate-200 bg-white/90 backdrop-blur px-1.5 py-0.5">
          <span className="text-[10px] font-medium tracking-wide text-[#1a1a1a]">
            Ads
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Lawyer Card ──────────────────────────────────────────────────────────────

const FALLBACK_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="320" viewBox="0 0 240 320">
      <rect width="240" height="320" fill="#e2e8f0"/>
      <circle cx="120" cy="120" r="56" fill="#cbd5e1"/>
      <rect x="52" y="196" width="136" height="90" rx="45" fill="#cbd5e1"/>
    </svg>`
  );

function cloudinaryAvatarRetina(url: string): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/"))
    return url;

  const targetW = 520;
  const targetH = 640;

  const [base, afterUpload] = url.split("/upload/");
  if (!afterUpload) return url;

  const parts = afterUpload.split("/");
  const first = parts[0] ?? "";
  const rest = parts.slice(1).join("/");

  const isVersionSegment = /^v\d+/.test(first);
  const transforms = `c_fill,g_auto,w_${targetW},h_${targetH},q_95,f_auto`;

  if (isVersionSegment) {
    return `${base}/upload/${transforms}/${first}/${rest}`;
  }
  return `${base}/upload/${transforms}/${rest}`;
}

function LawyerCardItem({ item }: { item: LawyerCard }) {
  const srcRaw = item.imageUrl || "";
  const isCloudinary = Boolean(srcRaw && srcRaw.includes("res.cloudinary.com"));

  const src = srcRaw
    ? isCloudinary
      ? cloudinaryAvatarRetina(srcRaw)
      : srcRaw
    : FALLBACK_AVATAR;

  return (
    <Link
      href={item.href}
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
      aria-label={`Profil von Anwalt ${item.name} ansehen`}
    >
      <div
        // REZOLVARE: Dimensiuni Tailwind responsive (Mobil vs Desktop)
        className="relative rounded-xl overflow-hidden bg-slate-200 shadow-sm border border-slate-200 transition-transform duration-200 active:scale-95 w-[132px] h-[160px] lg:w-[92px] lg:h-[112px]"
      >
        <div className="absolute top-1.5 left-1.5 bg-white/90 backdrop-blur-sm rounded-full w-4 h-4 flex items-center justify-center border border-slate-200 shadow-sm z-10">
          <StarIcon className="w-2.5 h-2.5 text-amber-500" />
        </div>

        <Image
          src={src}
          alt={`Anwalt ${item.name}`}
          fill
          className="object-cover pointer-events-none"
          sizes="(min-width: 1024px) 92px, 132px"
          loading={item.priority ? "eager" : "lazy"}
          priority={Boolean(item.priority)}
          quality={95}
          unoptimized={isCloudinary}
        />

        <div className="absolute inset-0 bg-linear-to-t from-slate-900/90 via-slate-900/10 to-transparent pointer-events-none" />

        <p className="absolute bottom-1.5 left-0 right-0 px-1 text-center z-10 text-xs font-bold text-white leading-tight drop-shadow-md pointer-events-none">
          {item.name}
        </p>
      </div>
    </Link>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCount(n: number): string {
  if (!Number.isFinite(n) || n < 0) return "0";
  if (n < 1000) return String(n);
  try {
    return new Intl.NumberFormat("de-AT", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(n);
  } catch {
    return String(n);
  }
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface PromoTopClientProps {
  items: CarouselItem[];
  platformAvgRating?: number | null;
  totalReviews?: number | null;
  windowDays?: number;
  viewAllHref?: string; 
  viewAllLabel?: string;
}

export default function PromoTopClient({
  items,
  platformAvgRating = null,
  totalReviews = null,
  windowDays = 30,
}: PromoTopClientProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const startXRef = React.useRef(0);
  const scrollLeftRef = React.useRef(0);

  const onMouseDown = React.useCallback((e: React.MouseEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    setIsDragging(true);
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
  }, []);

  const onMouseMove = React.useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || !scrollRef.current) return;
      e.preventDefault();
      const x = e.pageX - scrollRef.current.offsetLeft;
      const walk = (x - startXRef.current) * 2;
      scrollRef.current.scrollLeft = scrollLeftRef.current - walk;
    },
    [isDragging]
  );

  const stopDrag = React.useCallback(() => setIsDragging(false), []);

  const ratingText =
    platformAvgRating == null
      ? "—/5"
      : `${Number(platformAvgRating).toFixed(1)}/5`;

  const reviewsText =
    totalReviews == null
      ? "verifizierte Bewertungen"
      : `${formatCount(totalReviews)} verifizierte Bewertungen`;

  const desktopSpread = items.length >= 12;

  // REZOLVARE: Am unificat logica de layout folosind breakpoint-ul lg: din Tailwind.
  // Pe mobil avem snap și scroll plin, pe desktop (lg) modificăm justify-ul în funcție de numărul de carduri.
  const containerClasses = `
    flex pb-4 gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none snap-x snap-mandatory scroll-pl-4
    ${desktopSpread ? "lg:justify-between lg:px-4 lg:snap-none" : "lg:justify-start lg:snap-none lg:px-4"}
    ${isDragging ? "cursor-grabbing" : "cursor-grab"}
  `;

  return (
    <section className="w-full bg-white pt-8 md:py-8" aria-labelledby="promo-top-heading">
      <div className="mb-4 px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-0.5" aria-hidden="true">
            {[...Array(5)].map((_, i) => (
              <svg key={i} xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#222325" viewBox="0 0 16 16">
                <path d="M6.693 1.589c.544-1.068 2.07-1.068 2.615 0l1.561 3.064 3.394.54c1.183.189 1.654 1.638.808 2.486l-2.43 2.436.536 3.4c.186 1.184-1.048 2.08-2.115 1.536L8 13.49l-3.061 1.56c-1.068.543-2.302-.352-2.115-1.536l.535-3.4L.93 7.678c-.845-.847-.374-2.296.809-2.485l3.394-.54z" />
              </svg>
            ))}
          </div>

          <span className="text-base font-semibold text-[#1a1a1a]">{ratingText}</span>

          <div className="w-px h-4 bg-slate-200" aria-hidden="true" />

          <p className="text-sm text-[#1a1a1a] hidden sm:block">
            Durchschnittsbewertung (letzte {windowDays} Tage) • {reviewsText}
          </p>

          <TooltipProvider delayDuration={300}>
            <Tooltip>
              {/* REZOLVARE A11y & Mobile: Am adăugat type="button" pentru stabilitate pe mobile tap */}
              <TooltipTrigger type="button" className="flex items-center justify-center w-4 h-4 rounded-full border border-slate-300 cursor-help shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="none" viewBox="0 0 16 16" aria-hidden="true">
                  <path stroke="#404145" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 11.038h.006M6.65 6.313a1.35 1.35 0 1 1 2.486.729C8.733 7.669 8 8.267 8 9.012M14.75 8a6.75 6.75 0 1 1-13.5 0 6.75 6.75 0 0 1 13.5 0" vectorEffect="non-scaling-stroke" />
                </svg>
              </TooltipTrigger>
              <TooltipContent>
                <p>Enthält veröffentlichte und abgeschlossene Bewertungen der letzten {windowDays} Tage.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      <div
        ref={scrollRef}
        role="list"
        aria-label="Karussell empfohlener Anwälte"
        className={containerClasses}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            role="listitem"
            className={`flex-none snap-center lg:snap-align-none ${index === 0 ? "ml-4 lg:ml-0" : ""}`}
            onClick={(e) => isDragging && e.preventDefault()}
          >
            {item.type === "promo" ? (
              <PromoCardItem item={item} />
            ) : (
              <LawyerCardItem item={item} />
            )}
          </div>
        ))}
        {/* Spacer invizibil pentru mobil ca ultimul card să nu se lipească de marginea din dreapta */}
        <div className="flex-none w-4 lg:hidden" aria-hidden="true" />
      </div>
    </section>
  );
}