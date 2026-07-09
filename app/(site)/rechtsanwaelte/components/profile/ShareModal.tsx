// app/(site)/rechtsanwaelte/components/profile/ShareModal.tsx
// Booking.com-style share popover for the public lawyer profile. Compact white
// panel (360px) with exactly three options: Link kopieren / Facebook /
// X (ehemals Twitter). Uses the unified `radix-ui` Popover (same package as the
// shadcn tooltip) — no new dependency, no large Dialog.
"use client";

import { useState } from "react";
import { Popover } from "radix-ui";

interface ShareModalProps {
  lawyer: {
    business_name: string;
    avatar_url: string | null;
    address: string | null;
    slug: string;
  };
  children: React.ReactNode;
}

const ROW_CLASS =
  "flex h-14 w-full items-center gap-3 rounded-none px-3 text-left text-[16px] text-[#1a1a1a] transition-colors hover:bg-[#f5f5f5] focus:outline-none focus-visible:bg-[#f5f5f5] cursor-pointer";

export function ShareModal({ lawyer, children }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = `https://juravia.at/anwalt/${lawyer.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleShareFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(url, "_blank", "width=600,height=400");
  };

  const handleShareTwitter = () => {
    const url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`;
    window.open(url, "_blank", "width=600,height=400");
  };

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <div className="inline-flex">{children}</div>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          sideOffset={8}
          className="z-50 box-border w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg bg-white py-2 text-[#1a1a1a]"
          style={{ boxShadow: "0px 2px 8px 0px #1a1a1a29" }}
        >
          {/* Header */}
          <h2 className="px-3 pt-2 pb-1 text-[18px] font-semibold text-[#1a1a1a]">
            Diesen Anwalt teilen
          </h2>

          <div className="mt-1">
            {/* Link kopieren */}
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label={copied ? "Link kopiert" : "Link kopieren"}
              className={ROW_CLASS}
            >
              {copied ? (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="#008234"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span className="font-medium text-[#008234]">Link kopiert</span>
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="currentColor"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <path d="M17.25 22.5H3.75a.75.75 0 0 1-.75-.75V5.25a.75.75 0 0 0-1.5 0v16.5A2.25 2.25 0 0 0 3.75 24h13.5a.75.75 0 0 0 0-1.5m3.75-12v8.75a.25.25 0 0 1-.25.25H6.25a.25.25 0 0 1-.25-.25V1.75a.25.25 0 0 1 .25-.25h14.5a.25.25 0 0 1 .25.25zm1.5 0V1.75A1.75 1.75 0 0 0 20.75 0H6.25A1.75 1.75 0 0 0 4.5 1.75v17.5c0 .966.784 1.75 1.75 1.75h14.5a1.75 1.75 0 0 0 1.75-1.75z" />
                  </svg>
                  <span>Link kopieren</span>
                </>
              )}
            </button>

            {/* Facebook */}
            <button
              type="button"
              onClick={handleShareFacebook}
              aria-label="Auf Facebook teilen"
              className={ROW_CLASS}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="currentColor"
                aria-hidden="true"
                className="shrink-0"
              >
                <path d="M17.768 7H13.5l.5.5V5.6c-.04-.325.142-.562.4-.597l.087-.004 1.489.005.185.001.929.003.408.002a.5.5 0 0 0 .502-.5V.5a.5.5 0 0 0-.5-.5h-4.329C9.577 0 8 2.28 8 5.355V7.5l.5-.5h-3a.5.5 0 0 0-.5.5v4a.5.5 0 0 0 .5.5h3l-.5-.5v12a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 .5-.5v-12l-.5.5h3.851a.5.5 0 0 0 .497-.448l.417-4A.5.5 0 0 0 17.768 7m0 1-.497-.552-.417 4L17.35 11H13.5a.5.5 0 0 0-.5.5v12l.5-.5h-5l.5.5v-12a.5.5 0 0 0-.5-.5h-3l.5.5v-4l-.5.5h3a.5.5 0 0 0 .5-.5V5.355C9 2.77 10.224 1 13.171 1H17.5L17 .5v4.01l.502-.5-.408-.002-.93-.003h-.185L14.512 4a1.472 1.472 0 0 0-1.508 1.666L13 7.5a.5.5 0 0 0 .5.5z" />
              </svg>
              <span>Facebook</span>
            </button>

            {/* X (ehemals Twitter) */}
            <button
              type="button"
              onClick={handleShareTwitter}
              aria-label="Auf X (ehemals Twitter) teilen"
              className={ROW_CLASS}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 22.03 22.51"
                width="16"
                height="16"
                fill="currentColor"
                aria-hidden="true"
                className="shrink-0"
              >
                <path d="M13.11 9.53 21.31 0h-1.94l-7.12 8.28L6.56 0H0l8.6 12.52L0 22.51h1.94l7.52-8.74 6.01 8.74h6.56zm-2.66 3.09-.87-1.25-6.94-9.91h2.98l5.59 8 .87 1.25 7.27 10.4h-2.98l-5.93-8.49Z" />
              </svg>
              <span>X (ehemals Twitter)</span>
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
