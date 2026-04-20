"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";

export default function MissionTop() {
  // ===== Video =====
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(true);

  // ===== Rotating word =====
  const words = ["Avocati", "Notari", "Contabili", "Traducatori"] as const;
  const [idx, setIdx] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const sync = () => setPlaying(!v.paused && !v.ended);

    v.addEventListener("play", sync);
    v.addEventListener("pause", sync);
    v.addEventListener("ended", sync);

    v.play().catch(() => setPlaying(false));

    return () => {
      v.removeEventListener("play", sync);
      v.removeEventListener("pause", sync);
      v.removeEventListener("ended", sync);
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % words.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [reduceMotion, words.length]);

  const toggle = async () => {
    const v = videoRef.current;
    if (!v) return;

    if (v.paused) {
      try {
        await v.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const currentWord = words[idx];

  return (
    <LazyMotion features={domAnimation}>
      <section className="bg-white">
        {/* Canvas + padding exact */}
        <div className="mx-auto w-full max-w-[1440px] px-[24px] py-[72px] lg:px-[72px]">
          <div className="grid grid-cols-1 gap-[40px] lg:grid-cols-[664.4px_1fr] lg:gap-[120px]">
            {/* VIDEO */}
            <div
              className={[
                "relative overflow-hidden rounded-[32px] bg-black",
                // Mobile: 436.8 x 436.8 (fără overflow)
                "w-full max-w-[436.8px] aspect-square",
                // Desktop: 664.4 x 664.4 fix
                "lg:max-w-none lg:w-[664.4px] lg:h-[664.4px] lg:aspect-auto",
              ].join(" ")}
            >
              <video
                ref={videoRef}
                src="/about/demo.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="absolute inset-0 h-full w-full object-cover"
              />

              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Pauză video" : "Redă video"}
                aria-pressed={playing}
                className="absolute bottom-6 right-6 h-16 w-16"
              >
                {playing ? <PauseSVG /> : <PlaySVG />}
              </button>
            </div>

            {/* TEXT */}
            <div className="lg:self-center">
              <div className="text-xs tracking-[0.1em] text-[#1c2b33] font-bold">
                OUR MISSION
              </div>

              <h2 className="mt-5 text-[44px] leading-14 sm:text-[52px] lg:text-5xl text-[#1c2b33] font-semibold">
                Conectam lumea juridica #2026 —{" "}
                {/* Wrapper cu înălțime fixă ca să nu “sară” linia */}
                <span className="relative inline-block align-baseline">
                <span className="inline-flex h-[1.1em] overflow-hidden align-baseline">
                    <AnimatePresence mode="wait" initial={false}>
                    <m.span
                        key={currentWord}
                        className="inline-block text-blue-600"
                        style={{ willChange: "transform, opacity, filter" }}
                        initial={
                        reduceMotion
                            ? false
                            : { y: "110%", opacity: 0, filter: "blur(6px)" }
                        }
                        animate={
                        reduceMotion
                            ? undefined
                            : { y: "0%", opacity: 1, filter: "blur(0px)" }
                        }
                        exit={
                        reduceMotion
                            ? undefined
                            : { y: "-110%", opacity: 0, filter: "blur(6px)" }
                        }
                        transition={
                        reduceMotion
                            ? undefined
                            : {
                                y: { type: "spring", stiffness: 520, damping: 44, mass: 0.9 },
                                opacity: { duration: 0.18, ease: "easeOut" },
                                filter: { duration: 0.22, ease: "easeOut" },
                            }
                        }
                    >
                        {currentWord}
                    </m.span>
                    </AnimatePresence>
                </span>
                </span>

                .
              </h2>
            </div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}

/* SVG-uri exacte */

function PlaySVG() {
  return (
    <svg className="_asis" width="100%" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.5">
        <path
          d="M63 32C63 49.1208 49.1208 63 32 63C14.8792 63 1 49.1208 1 32C1 14.8792 14.8792 1 32 1C49.1208 1 63 14.8792 63 32Z"
          fill="#1C2B33"
          stroke="white"
          strokeWidth="2"
        />
      </g>
      <g clipPath="url(#clip0_2116_15052)">
        <mask
          id="mask0_2116_15052"
          style={{ maskType: "luminance" }}
          maskUnits="userSpaceOnUse"
          x="19"
          y="18"
          width="30"
          height="29"
        >
          <path d="M48.4361 18H19.9961V46.44H48.4361V18Z" fill="white" />
        </mask>
        <g mask="url(#mask0_2116_15052)">
          <path
            d="M43.1073 29.1412C45.4773 30.5095 45.4773 33.9303 43.1073 35.2986L28.8873 43.5085C26.5173 44.8769 23.5548 43.1666 23.5548 40.4299L23.5548 24.01C23.5548 21.2734 26.5173 19.563 28.8873 20.9313L43.1073 29.1412Z"
            fill="white"
          />
        </g>
      </g>
      <defs>
        <clipPath id="clip0_2116_15052">
          <rect width="28.44" height="28.44" fill="white" transform="translate(20 18)" />
        </clipPath>
      </defs>
    </svg>
  );
}

function PauseSVG() {
  return (
    <svg className="_asit" width="100%" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.5">
        <path
          d="M63 32C63 49.1208 49.1208 63 32 63C14.8792 63 1 49.1208 1 32C1 14.8792 14.8792 1 32 1C49.1208 1 63 14.8792 63 32Z"
          fill="#1C2B33"
          stroke="white"
          strokeWidth="2"
        />
      </g>
      <path
        d="M26.2954 22.7393C25.6409 22.7393 25.1104 23.2698 25.1104 23.9242V40.5143C25.1104 41.1688 25.6409 41.6992 26.2954 41.6992H29.6133C30.2678 41.6992 30.7984 41.1688 30.7984 40.5143V23.9242C30.7984 23.2698 30.2678 22.7393 29.6133 22.7393H26.2954Z"
        fill="white"
      />
      <path
        d="M34.8286 22.7393C34.1741 22.7393 33.6436 23.2698 33.6436 23.9242V40.5143C33.6436 41.1688 34.1741 41.6992 34.8286 41.6992H38.1465C38.801 41.6992 39.3316 41.1688 39.3316 40.5143V23.9242C39.3316 23.2698 38.801 22.7393 38.1465 22.7393H34.8286Z"
        fill="white"
      />
    </svg>
  );
}
