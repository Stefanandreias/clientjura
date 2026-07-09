// app/(site)/rechtsanwaelte/components/profile/VideoSection.tsx
//
// "Video" section on the public lawyer profile. Videos come from the public
// lawyer profile API (normalized in lib/services/lawyers/videoProfileService.ts)
// and are passed in as props — no mock data, no client-side fetching here. The
// section is server-rendered (good for SEO); interaction lives in the client
// component. Renders nothing when there are no videos.
import type { ProfileVideo } from "@/lib/services/lawyers/videoProfileService";
import VideoCarouselClient from "./VideoCarouselClient";

export default function VideoSection({ videos }: { videos: ProfileVideo[] }) {
  // 0 videos → render nothing (no empty section on the profile).
  if (!videos || videos.length === 0) return null;

  return (
    // overflow-hidden + max-w-full keep the horizontal carousel from expanding
    // the profile's grid column; the slider scrolls inside its own container.
    <section aria-labelledby="profile-video-heading" className="w-full max-w-full overflow-hidden">
      <VideoCarouselClient videos={videos} />
    </section>
  );
}
