// lib/services/lawyers/videoProfileService.ts
//
// Public lawyer-profile video mapping.
//
// The public lawyer profile API already embeds the videos (VendorVideoPublicSerializer,
// filtered to active + ready and ordered by sort_order), so this module does NOT
// perform its own request — it normalizes `profile.videos` into a UI-friendly
// shape. Vendor/dashboard endpoints (e.g. /api/vendor/videos/) are private and
// are intentionally never called here.
import type {
  PublicLawyerProfile,
  PublicProfileVideo,
  PublicProfileVideoSource,
} from "./types";

// Business rule: at most 3 videos are shown on a public profile.
export const MAX_PROFILE_VIDEOS = 3;

/** UI-friendly (camelCase) public video, consumed by the Video section. */
export type ProfileVideo = {
  id: string;
  sourceType: PublicProfileVideoSource;
  title: string;
  subtitle?: string;
  description?: string;
  thumbnailUrl?: string;
  durationSeconds?: number | null;
  durationLabel?: string;
  externalVideoId?: string | null;
  muxPlaybackId?: string | null;
  embedUrl?: string | null;
  playbackUrl?: string | null;
};

/** "265" → "04:25". Returns undefined for missing/invalid durations (no badge). */
function formatDurationLabel(seconds?: number | null): string | undefined {
  if (seconds == null || !Number.isFinite(seconds) || seconds <= 0) return undefined;
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Best thumbnail the API offers, in priority order. */
function pickThumbnail(v: PublicProfileVideo): string | undefined {
  return (
    v.effective_thumbnail ||
    v.custom_thumbnail_url ||
    v.thumbnail_url ||
    v.thumbnail ||
    undefined
  );
}

function mapVideo(v: PublicProfileVideo): ProfileVideo {
  const description = v.description?.trim() || undefined;
  return {
    id: String(v.id),
    sourceType: v.source_type,
    title: v.title,
    // No reliable date field is exposed publicly; use the description as the
    // secondary line when present (the card omits it when undefined).
    subtitle: description,
    description,
    thumbnailUrl: pickThumbnail(v),
    durationSeconds: v.duration_seconds,
    durationLabel: formatDurationLabel(v.duration_seconds),
    externalVideoId: v.external_video_id,
    muxPlaybackId: v.mux_playback_id,
    embedUrl: v.embed_url,
    playbackUrl: v.playback_url,
  };
}

/**
 * Normalize the raw `videos` array from the profile response into the UI shape.
 * The API is treated as the source of truth for visibility (it already filters
 * active + ready); we only cap the count to the public maximum (3).
 */
export function normalizeProfileVideos(
  videos?: PublicProfileVideo[] | null
): ProfileVideo[] {
  if (!Array.isArray(videos) || videos.length === 0) return [];
  return videos
    .filter((v) => v && v.id && v.title)
    .slice(0, MAX_PROFILE_VIDEOS)
    .map(mapVideo);
}

/** Convenience: pull + normalize videos straight off a fetched profile. */
export function getProfileVideosFromLawyer(
  profile: Pick<PublicLawyerProfile, "videos"> | null | undefined
): ProfileVideo[] {
  return normalizeProfileVideos(profile?.videos);
}
