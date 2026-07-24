"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Star } from "lucide-react"

import type { AssistantLawyerCard as AssistantLawyerCardData } from "@/lib/services/assistant/types"

/** Fallback avatar shown when a lawyer has no usable image (public/assets/). */
const PLACEHOLDER_IMAGE = "/assets/placeholder.png"

function isUsableImageSrc(url: unknown): url is string {
  return typeof url === "string" && url.trim().length > 0
}

/**
 * Compact lawyer card for the assistant panel.
 *
 * Every field is rendered straight from the backend payload and only when
 * that exact field is present. Nothing is inferred: no service, consultation
 * mode, availability, language or rating is displayed unless the backend
 * explicitly supplied it. `online_price_from` is the video-consultation
 * price per 30 minutes, so it is labelled as such and never as a general
 * price.
 */
function AssistantLawyerCard({ lawyer }: { lawyer: AssistantLawyerCardData }) {
  const initialImageSrc = isUsableImageSrc(lawyer.avatar_url)
    ? lawyer.avatar_url
    : PLACEHOLDER_IMAGE
  const [imageSrc, setImageSrc] = React.useState(initialImageSrc)

  React.useEffect(() => {
    setImageSrc(initialImageSrc)
  }, [initialImageSrc])

  const category = lawyer.categories[0]?.title ?? null
  const hasRating =
    typeof lawyer.rating_avg === "string" &&
    lawyer.rating_avg.length > 0 &&
    lawyer.rating_count > 0

  return (
    <Link
      className="flex h-full w-full items-start gap-3 rounded-2xl border border-border-light bg-white p-3 text-left transition-colors hover:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
      href={lawyer.profile_path}
      prefetch={false}
    >
      <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-[#f1f1f1]">
        <Image
          alt=""
          className="object-cover"
          fill
          onError={() => {
            if (imageSrc !== PLACEHOLDER_IMAGE) setImageSrc(PLACEHOLDER_IMAGE)
          }}
          sizes="44px"
          src={imageSrc}
        />
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold leading-5 text-text-primary">
          {lawyer.business_name}
        </span>

        {(lawyer.city || category) && (
          <span className="truncate text-xs leading-4 text-text-secondary">
            {[lawyer.city, category].filter(Boolean).join(" · ")}
          </span>
        )}

        {(hasRating || lawyer.online_price_from) && (
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-4 text-text-secondary">
            {hasRating && (
              <span className="inline-flex items-center gap-1">
                <Star
                  aria-hidden="true"
                  className="size-3.5 fill-[#f5b301] text-[#f5b301]"
                  strokeWidth={1.6}
                />
                <span className="font-medium text-text-primary">
                  {lawyer.rating_avg}
                </span>
                <span>({lawyer.rating_count})</span>
              </span>
            )}
            {lawyer.online_price_from && (
              <span>Online-Beratung ab {lawyer.online_price_from} €/30 Min.</span>
            )}
          </span>
        )}
      </span>
    </Link>
  )
}

export { AssistantLawyerCard }
