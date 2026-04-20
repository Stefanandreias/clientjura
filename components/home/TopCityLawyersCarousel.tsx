// components/city/TopCityLawyersCarousel.tsx
"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  animate as fmAnimate,
} from "framer-motion";

export type CityTopLawyer = {
  id: string;
  name: string;
  slug: string;
  avatarUrl: string | null;
  avgRating?: number;
};

const FALLBACK_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="240" height="320">
      <rect width="240" height="320" fill="#e2e8f0"/>
      <circle cx="120" cy="120" r="56" fill="#cbd5e1"/>
      <rect x="52" y="196" width="136" height="90" rx="45" fill="#cbd5e1"/>
    </svg>
  `);

function optimizeCloudinary(url: string) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/"))
    return url;

  const [base, rest] = url.split("/upload/");
  if (!rest) return url;

  // oversample pentru claritate pe card mic
  const transforms = "c_fill,g_auto,w_520,h_640,q_95,f_auto";

  // păstrează segmentul de versiune dacă există (v123...)
  if (rest.startsWith("v")) {
    const [version, ...path] = rest.split("/");
    return `${base}/upload/${transforms}/${version}/${path.join("/")}`;
  }

  return `${base}/upload/${transforms}/${rest}`;
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

function LawyerCard({ item }: { item: CityTopLawyer }) {
  const srcRaw = item.avatarUrl || "";
  const isCloudinary = srcRaw.includes("res.cloudinary.com");
  const src = srcRaw
    ? isCloudinary
      ? optimizeCloudinary(srcRaw)
      : srcRaw
    : FALLBACK_AVATAR;

  const width = 132;
  const height = 160;

  return (
    <Link
      href={`/rechtsanwaelte/${item.slug}`}
      className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      aria-label={`Vezi profilul avocatului ${item.name}`}
    >
      <motion.div
        className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-200 shadow-sm"
        style={{ width, height }}
        whileHover={{
          scale: 1.015,
          y: -1,
          boxShadow:
            "0 0 0 1px rgba(15,23,42,0.12), 0 10px 26px rgba(15,23,42,0.10)",
        }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
      >
        {/* ✅ Top badge */}
        <div className="absolute top-1.5 left-1.5 z-20 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/35 backdrop-blur-md px-2 py-0.5">
          <StarIcon className="h-3 w-3 text-white/90" />
          <span className="text-[10px] font-semibold tracking-wide text-white/90">
            Top
          </span>
        </div>

        <Image
          src={src}
          alt={`Avocat ${item.name}`}
          fill
          className="object-cover"
          sizes="132px"
          quality={95}
          unoptimized={isCloudinary}
        />

        {/* highlight premium subtil */}
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <div className="absolute -top-8 -left-10 h-24 w-48 rotate-12 bg-linear-to-r from-white/20 via-white/8 to-transparent blur-[1px]" />
        </div>

        <div className="absolute inset-0 bg-linear-to-t from-slate-900/90 via-slate-900/10 to-transparent pointer-events-none" />

        <div className="absolute bottom-1.5 left-0 right-0 px-2 text-center z-10">
          <p className="text-xs font-bold text-white drop-shadow-md line-clamp-2">
            {item.name}
          </p>
        </div>
      </motion.div>
    </Link>
  );
}

export default function TopCityLawyersCarousel({
  cityLabel,
  items,
  autoSeconds = 45,
}: {
  cityLabel: string;
  items: CityTopLawyer[];
  autoSeconds?: number;
}) {
  const reduceMotion = useReducedMotion();

  const containerRef = React.useRef<HTMLDivElement>(null);
  const seqRef = React.useRef<HTMLDivElement>(null);

  const [seqWidth, setSeqWidth] = React.useState(0);
  const [containerWidth, setContainerWidth] = React.useState(0);

  const x = useMotionValue(0);
  const animationRef = React.useRef<ReturnType<typeof fmAnimate> | null>(null);

  const stop = React.useCallback(() => {
    animationRef.current?.stop();
    animationRef.current = null;
  }, []);

  React.useEffect(() => {
    if (!seqRef.current || !containerRef.current) return;

    const measure = () => {
      setSeqWidth(seqRef.current!.scrollWidth);
      setContainerWidth(containerRef.current!.clientWidth);
    };

    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(seqRef.current);
    ro.observe(containerRef.current);

    return () => ro.disconnect();
  }, []);

  // animăm doar dacă depășim lățimea containerului
  const shouldLoop =
    !reduceMotion &&
    items &&
    items.length > 0 &&
    seqWidth > 0 &&
    containerWidth > 0 &&
    seqWidth > containerWidth + 8;

  const start = React.useCallback(() => {
    stop();
    if (!shouldLoop) return;

    const current = x.get();
    const mod = ((-current % seqWidth) + seqWidth) % seqWidth;
    x.set(-mod);

    const startX = x.get();

    animationRef.current = fmAnimate(x, startX - seqWidth, {
      duration: autoSeconds,
      ease: "linear",
      repeat: Infinity,
    });
  }, [autoSeconds, seqWidth, shouldLoop, stop, x]);

  React.useEffect(() => {
    if (!shouldLoop) {
      stop();
      x.set(0);
      return;
    }
    start();
    return stop;
  }, [shouldLoop, start, stop, x]);

  if (!items || items.length === 0) return null;

  return (
    <section
      className="w-full bg-white mb-4"
      aria-label={`Top avocați în ${cityLabel}`}
    >
      <div
        ref={containerRef}
        className="relative overflow-hidden"
        onPointerEnter={shouldLoop ? stop : undefined}
        onPointerLeave={shouldLoop ? start : undefined}
        onFocusCapture={shouldLoop ? stop : undefined}
        onBlurCapture={shouldLoop ? start : undefined}
      >
        <div className="pointer-events-none absolute inset-0 z-10">
          <div className="absolute left-0 top-0 h-full w-10 bg-linear-to-r from-white to-transparent" />
          <div className="absolute right-0 top-0 h-full w-10 bg-linear-to-l from-white to-transparent" />
        </div>

        <motion.div className="flex gap-2 pb-4" style={{ x, willChange: "transform" }}>
          <div ref={seqRef} className="flex gap-2">
            {items.map((it) => (
              <LawyerCard key={`a-${it.id}`} item={it} />
            ))}
          </div>

          {shouldLoop ? (
            <div className="flex gap-2" aria-hidden="true">
              {items.map((it) => (
                <LawyerCard key={`b-${it.id}`} item={it} />
              ))}
            </div>
          ) : null}
        </motion.div>
      </div>
    </section>
  );
}
