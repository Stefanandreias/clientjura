// app/(site)/rechtsanwaelte/components/profile/VideoCarouselClient.tsx
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
// Lazy Mux player — only pulls the heavy player bundle when a Mux video is
// actually opened in the modal (never on initial profile render).
import MuxPlayer from "@mux/mux-player-react/lazy";
import type { ProfileVideo } from "@/lib/services/lawyers/videoProfileService";

// Neutral fallback shown behind the thumbnail (and if the image fails to load),
// so a card never renders as an empty box when a video has no thumbnail.
const THUMB_FALLBACK = "bg-neutral-100 bg-linear-to-br from-slate-100 to-slate-200";

// ── Shared class fragments ────────────────────────────────────────────────────

// Refined, light card shell (Framer-inspired): subtle border + soft shadow.
// Intentionally STATIC — no hover lift and no hover shadow change; the card must
// not move or resize on hover. Only the play button reacts (see PLAY_GLASS).
const CARD_SHELL =
  "group relative block w-full cursor-pointer overflow-hidden rounded-[12px] border border-black/[0.06] bg-white text-left shadow-[0_1px_4px_rgba(0,0,0,0.04)] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus";

// Premium glass play button — smaller (p-14, rounded-16) with a white icon.
// The visual style is shared verbatim between the cards and the modal viewer so
// they look identical.
const PLAY_GLASS_BASE =
  "inline-flex h-auto w-auto items-center justify-center overflow-clip rounded-[16px] border border-white/10 bg-white/50 p-[14px] text-white backdrop-blur-[10px]";

// Card variant: hidden on desktop until hover/focus, always shown on touch (no
// hover there). `pointer-events-none` so the parent card owns clicks. This is the
// ONLY element that changes on hover.
const PLAY_GLASS = `pointer-events-none ${PLAY_GLASS_BASE} transition duration-200 ease-out opacity-100 scale-100 md:opacity-0 md:scale-95 md:group-hover:opacity-100 md:group-hover:scale-100 md:group-focus-visible:opacity-100 md:group-focus-visible:scale-100`;

// Duration badge — glass chip, bottom-right of the thumbnail.
const DURATION_BADGE =
  "absolute bottom-[10px] right-[10px] flex h-min w-min items-center justify-center rounded-[4px] bg-[rgba(82,88,102,0.1)] px-[5px] py-[2px] text-[11px] leading-none text-white backdrop-blur-[10px] [text-shadow:0_1px_2px_rgba(0,0,0,0.35)]";

// Native horizontal scroll-snap slider; scrollbar hidden without a CSS file.
// `w-full min-w-0` ensures the flex scroll container never grows past its parent
// (which would push horizontal overflow onto the page).
const SLIDER =
  "flex w-full min-w-0 gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

const ARROW =
  "flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white/80 text-text-secondary shadow-[0_1px_4px_rgba(0,0,0,0.04)] backdrop-blur transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-focus";

// ── Inline icons ──────────────────────────────────────────────────────────────
function PlayIcon({ className = "h-5 w-5" }: { className?: string }) {
  // Crisp, slightly rounded triangle, optically nudged right so it reads centered.
  return (
    <svg viewBox="0 0 24 24" className={`${className} translate-x-[1px]`} fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.54.84l10.29-6.86a1 1 0 0 0 0-1.68L9.54 4.3A1 1 0 0 0 8 5.14z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d={dir === "left" ? "M15.75 19.5L8.25 12l7.5-7.5" : "M8.25 4.5l7.5 7.5-7.5 7.5"}
      />
    </svg>
  );
}

// ── Thumbnail (shared by cards and the viewer) ─────────────────────────────────
function Thumb({ video, imgClass = "" }: { video: ProfileVideo; imgClass?: string }) {
  return (
    <>
      <div className={`absolute inset-0 ${THUMB_FALLBACK}`} aria-hidden="true" />
      {video.thumbnailUrl ? (
        // Plain <img>: the real thumbnail URLs (Cloudinary / provider CDNs) render
        // without a next.config allowlist change. On error we hide the broken
        // image so the neutral fallback remains visible.
        <img
          src={video.thumbnailUrl}
          alt=""
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover object-center ${imgClass}`}
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : null}
    </>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
type CardProps = {
  video: ProfileVideo;
  onOpen: () => void;
  // The lone/featured card is image-only; slider cards keep title + subtitle.
  showMeta?: boolean;
  // Larger 16:9 treatment used when there is exactly one video.
  large?: boolean;
};

function VideoCard({ video, onOpen, showMeta = true, large = false }: CardProps) {
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen();
    }
  };

  // role="button" (not <button>) so the card may hold heading/paragraph flow
  // content while remaining keyboard-accessible.
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={onKey}
      aria-label={`Video abspielen: ${video.title}`}
      className={CARD_SHELL}
    >
      <div
        className={`relative overflow-hidden ${large ? "aspect-video" : "aspect-[1.4] min-h-[150px]"}`}
      >
        {/* Static thumbnail — no hover zoom, no hover scrim, no layout shift. */}
        <Thumb video={video} />
        {/* centered glass play control — the only element that reacts to hover */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={PLAY_GLASS} aria-hidden="true">
            <PlayIcon className={large ? "h-6 w-6" : "h-5 w-5"} />
          </span>
        </div>
        {video.durationLabel ? <span className={DURATION_BADGE}>{video.durationLabel}</span> : null}
      </div>

      {showMeta ? (
        <div className="p-3">
          <h3 title={video.title} className="line-clamp-1 font-medium text-sm text-text-primary">
            {video.title}
          </h3>
          {video.subtitle ? (
            <p className="line-clamp-1 text-xs text-placeholder">{video.subtitle}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

// ── Player surface ─────────────────────────────────────────────────────────────
// Source-specific playback:
//   youtube / vimeo → iframe (youtube-nocookie / player.vimeo.com)
//   mux             → official @mux/mux-player-react (never an iframe / raw .m3u8)
function VideoEmbed({ video }: { video: ProfileVideo }) {
  // Mux → official Mux player.
  if (video.sourceType === "mux") {
    if (!video.muxPlaybackId) {
      // Safe fallback when the playback id is missing (e.g. still processing).
      return (
        <div className="absolute inset-0">
          <Thumb video={video} imgClass="opacity-90" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded bg-black/50 px-3 py-1.5 text-xs text-white/90 backdrop-blur">
              Video ist derzeit nicht verfügbar.
            </span>
          </div>
        </div>
      );
    }
    return (
      <MuxPlayer
        playbackId={video.muxPlaybackId}
        streamType="on-demand"
        // Chromecast is disabled at the library level via patch-package
        // (patches/castable-video+*.patch neutralizes loadCastFramework), so the
        // player never requests the Google Cast sender script and the CSP stays
        // strict — no disableRemotePlayback prop needed (it isn't typed on the
        // lazy player anyway).
        metadata={{ video_id: video.id, video_title: video.title }}
        poster={video.thumbnailUrl || undefined}
        className="absolute inset-0"
        style={{ width: "100%", height: "100%" }}
      />
    );
  }

  // YouTube / Vimeo → iframe. Prefer the API embed_url; fall back to building it
  // from externalVideoId (both resolve to the same youtube-nocookie / vimeo URL).
  const iframeSrc =
    video.embedUrl ||
    (video.sourceType === "youtube" && video.externalVideoId
      ? `https://www.youtube-nocookie.com/embed/${video.externalVideoId}`
      : video.sourceType === "vimeo" && video.externalVideoId
        ? `https://player.vimeo.com/video/${video.externalVideoId}`
        : null);

  if (iframeSrc) {
    return (
      <iframe
        src={iframeSrc}
        title={video.title}
        className="absolute inset-0 h-full w-full"
        // Modern `allow` only — no legacy allowFullScreen (which would otherwise
        // log "Allow attribute will take precedence over 'allowfullscreen'").
        allow="autoplay; fullscreen; picture-in-picture; unload"
      />
    );
  }

  // Missing external id → thumbnail placeholder with the glass play button.
  return (
    <div className="absolute inset-0">
      <Thumb video={video} imgClass="opacity-90" />
      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
        <span className={PLAY_GLASS_BASE} aria-hidden="true">
          <PlayIcon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

// ── Viewer overlay ─────────────────────────────────────────────────────────────
function VideoViewer({ video, onClose }: { video: ProfileVideo; onClose: () => void }) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    // Lock background scroll while the viewer is open.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Move focus into the dialog for keyboard/AT users.
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 0);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(t);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Video: ${video.title}`}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
    >
      {/* dim + blur backdrop; click outside closes */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div className="relative z-[101] w-full max-w-4xl">
        <div className="mb-3 flex justify-end">
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Video schließen"
            className="flex items-center justify-center rounded-[16px] border border-white/15 bg-white/20 p-3 text-white backdrop-blur-[10px] transition-colors hover:bg-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="relative mx-auto aspect-video w-full overflow-hidden rounded-[14px] bg-black shadow-2xl">
          <VideoEmbed video={video} />
        </div>

        <div className="mt-3">
          <h3 className="font-medium text-white">{video.title}</h3>
          {video.subtitle ? <p className="text-xs text-white/60">{video.subtitle}</p> : null}
        </div>
      </div>
    </div>
  );
}

// ── Section body ────────────────────────────────────────────────────────────—
export default function VideoCarouselClient({ videos }: { videos: ProfileVideo[] }) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [openVideo, setOpenVideo] = useState<ProfileVideo | null>(null);

  const count = videos.length;
  // Desktop shows arrows only when the row can overflow (≥ 3); mobile shows the
  // single-card slider arrows from 2 upward.
  const showArrows = count >= 2;

  const scrollByDir = useCallback((dir: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const slide = el.querySelector<HTMLElement>("[data-slide]");
    const amount = slide ? slide.clientWidth + 16 /* gap-4 */ : el.clientWidth;
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  }, []);

  return (
    <div className="w-full min-w-0">
      {/* Title row — arrows drive the MOBILE slider only (desktop is a static
          grid with no scroll), so they are hidden on desktop. */}
      <div className="mb-4 flex items-center justify-between">
        <h2 id="profile-video-heading" className="text-xl font-semibold text-text-primary">
          Video
        </h2>
        {showArrows ? (
          <div className="flex gap-2 md:hidden">
            <button type="button" onClick={() => scrollByDir(-1)} aria-label="Vorheriges Video" className={ARROW}>
              <Chevron dir="left" />
            </button>
            <button type="button" onClick={() => scrollByDir(1)} aria-label="Nächstes Video" className={ARROW}>
              <Chevron dir="right" />
            </button>
          </div>
        ) : null}
      </div>

      {count === 1 ? (
        // One video → a single, prominent image-only card (both breakpoints).
        <div className="max-w-[640px]">
          <VideoCard video={videos[0]} onOpen={() => setOpenVideo(videos[0])} showMeta={false} large />
        </div>
      ) : (
        <>
          {/* MOBILE: one-card horizontal slider (swipe + arrows). No half next card. */}
          <div ref={sliderRef} className={`md:hidden ${SLIDER}`}>
            {videos.map((v) => (
              <div key={v.id} data-slide className="min-w-full shrink-0 snap-start">
                <VideoCard video={v} onOpen={() => setOpenVideo(v)} />
              </div>
            ))}
          </div>

          {/* DESKTOP: static grid, no carousel. 2 → two cards, 3 → three cards. */}
          <div className={`hidden gap-4 md:grid ${count >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} onOpen={() => setOpenVideo(v)} />
            ))}
          </div>
        </>
      )}

      {openVideo ? <VideoViewer video={openVideo} onClose={() => setOpenVideo(null)} /> : null}
    </div>
  );
}
